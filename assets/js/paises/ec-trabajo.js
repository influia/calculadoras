/* Ecuador: sueldo, décimos, vacaciones, licencias y despido */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, entero, pos, rentaEmpleado, conLey, diasVacaciones, parse, mas, dias, fecha, antiguedad, pendientes, error, salida, R, din, pct, dt, num, op, siNo, region, COR, primero, deRegion, LEY, conDescuento } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) }), IE = D.iess / 100, sinSueldo = () => error('Escribe tu sueldo.');
  const FIN = '2027-01-31', INI = '2021-03-15';

  T({
    id: 'sueldo-liquido', prioridad: 9, titulo: 'Calculadora de sueldo líquido', tituloCorto: 'Sueldo líquido', corto: 'Menos IESS y renta, con o sin décimos.',
    desc: 'Calcula cuánto recibes cada mes después del aporte al IESS y del impuesto a la renta, con décimos y fondos de reserva si los cobras mensualizados.',
    fuentes: [F.iess, F.renta, F.gastos], ayuda: `En el sector privado el trabajador aporta 9,45% al IESS. El impuesto a la renta se reparte en doce meses: se resta el aporte, se aplica la tabla de 2027 y se descuenta el 18% de tus gastos personales. La canasta para ese tope es la de enero de 2026 (${$f(D.canastaRebaja)}), hasta que salga la de 2027. ${LEY}`,
    campos: [din('s', 'Sueldo por mes', 900), siNo('d', '¿Cobras los décimos cada mes?'), siNo('f', '¿Cobras los fondos de reserva cada mes?'), din('g', 'Gastos personales del año, con factura', 5000), num('c', 'Cargas familiares', 0), conDescuento()],
    calcular(v) {
      if (!(v.s > 0)) return sinSueldo(); const ap = v.s * IE, r = rentaEmpleado(v.s, v.g, v.c), ir = r.x / 12, d = v.d === 'si' ? conLey((v.s + D.sbu) / 12, v.ley) : 0, f = v.f === 'si' ? v.s * 0.0833 : 0, t = v.s - ap - ir + d + f;
      return salida('Recibes por mes', t, [['Aporte al IESS (9,45%)', 0 - ap], ['Impuesto a la renta', 0 - ir], d && ['Décimos del mes', d], f && ['Fondos de reserva del mes', f]], [`De ${$f(v.s)} te llegan <strong>${$f(t)}</strong>.`, ir ? '' : 'Con ese sueldo no te toca pagar impuesto a la renta.', v.s < D.sbu ? 'Es menos que el salario básico: solo es legal si trabajas menos de 40 horas por semana.' : ''], { barra: [['Tu sueldo', v.s - ap - ir, COR.a], ['Décimos y fondos', d + f, COR.c], ['IESS', ap, COR.d], ['Renta', ir, COR.b]] });
    },
    claves: [/sueldo (liquido|neto)|cuanto (me queda|recibo|cobro)|\biess\b/], desdeTexto: conS
  });

  T({
    id: 'sueldo-bruto', prioridad: 14, titulo: 'De sueldo líquido a sueldo bruto', tituloCorto: 'Sueldo bruto', corto: 'Cuánto pedir para recibir lo que quieres.',
    desc: 'Pon lo que quieres recibir en tu cuenta y mira qué sueldo bruto tienes que negociar y cuánto le cuesta a la empresa.',
    fuentes: [F.iess, F.renta], ayuda: 'Busca el sueldo que, menos el 9,45% del IESS y la renta mensual, da lo que pides. No cuenta gastos personales, así que si presentas facturas puedes recibir algo más.',
    campos: [din('s', 'Quieres recibir por mes', 1000)],
    calcular(v) {
      if (!(v.s > 0)) return sinSueldo(); const neto = x => x * (1 - IE) - rentaEmpleado(x, 0, 0).x / 12; let a = v.s, b = v.s * 3; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (neto(m) < v.s) a = m; else b = m; }
      return salida('Sueldo bruto a pedir', b, [['Aporte al IESS', b * IE], ['Impuesto a la renta por mes', rentaEmpleado(b, 0, 0).x / 12], ['Aporte de la empresa (11,15%)', b * 0.1115]], `Para recibir ${$f(v.s)} necesitas un sueldo de <strong>${$f(b)}</strong>.`);
    },
    claves: [/bruto/], desdeTexto: conS
  });

  T({
    id: 'salario-basico', prioridad: 8, titulo: 'Salario básico 2027 en Ecuador', tituloCorto: 'Salario básico 2027', corto: 'Por mes, día y hora.',
    desc: 'Mira cuánto es el salario básico unificado de 2027 según las horas que trabajas y cuánto subió desde otros años.',
    fuentes: [F.sbu, F.sbuHist], ayuda: `El salario básico unificado (SBU) es de ${$f(D.sbu)} desde el 1 de enero de 2027, por el Decreto 538. En 2026 era de ${$f(D.sbu26)}. Corresponde a 40 horas por semana: con menos horas se paga en proporción.`,
    campos: [num('h', 'Horas por semana', 40, 'horas'), op('y', 'Comparar con', '2026', Object.entries(D.historia).filter(([y]) => +y < 2027).reverse().map(([y, x]) => [y, `${y} (${$f(x)})`]))],
    calcular(v) { const h = Math.min(40, pos(v.h)); if (!h) return error('Escribe las horas.'); const x = D.sbu * h / 40, a = D.historia[v.y]; return salida('Mínimo por mes', x, [['Por día', x / 30], ['Por hora', D.sbu / 240], ['Recibes, menos IESS', x * (1 - IE)], [`Suba desde ${v.y}`, (D.sbu / a - 1) * 100, 'pct'], ['En dólares', D.sbu - a]], `Con ${n(h)} horas por semana el mínimo es <strong>${$f(x)}</strong>.`); },
    claves: [/salario (basico|minimo)|sueldo (basico|minimo)|\bsbu\b/]
  });

  T({
    id: 'valor-hora', prioridad: 12, titulo: 'Cuánto vale tu hora de trabajo', tituloCorto: 'Valor de tu hora', corto: 'Tu sueldo dividido para 240.',
    desc: 'Pasa tu sueldo mensual a valor por día y por hora para revisar horas extra, atrasos y faltas.',
    fuentes: [F.extras], ayuda: 'El valor de la hora se saca dividiendo el sueldo para 240, y el del día dividiendo para 30.',
    campos: [din('s', 'Sueldo por mes', 700)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const h = v.s / 240; return salida('Tu hora vale', h, [['Tu día', v.s / 30], ['Hora suplementaria (50%)', h * 1.5], ['Hora extraordinaria (100%)', h * 2], ['Hora nocturna (25%)', h * 1.25]], `Cada hora común vale <strong>${$f(h)}</strong>.`); },
    claves: [/valor.*hora|cuanto vale.*hora/], desdeTexto: conS
  });

  T({
    id: 'horas-extra', prioridad: 11, titulo: 'Calculadora de horas extra', tituloCorto: 'Horas extra', corto: 'Suplementarias al 50% y extraordinarias al 100%.',
    desc: 'Calcula cuánto te deben pagar por horas suplementarias y extraordinarias según tu sueldo.',
    fuentes: [F.extras, F.codigo], ayuda: 'La hora común es el sueldo dividido para 240. Hasta la medianoche se paga con 50% más. De medianoche a 6 de la mañana, y en sábados, domingos y feriados de descanso, con 100% más. El límite es de 4 horas por día y 12 por semana.',
    campos: [din('s', 'Sueldo por mes', 600), num('a', 'Horas al 50%', 10, 'horas'), num('b', 'Horas al 100%', 4, 'horas')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const h = v.s / 240, a = pos(v.a) * h * 1.5, b = pos(v.b) * h * 2, t = a + b; return salida('Horas extra', t, [['Hora común', h], ['Suplementarias', a], ['Extraordinarias', b], ['Recibes, menos IESS', t * (1 - IE)], ['Suman a tu décimo tercero', t / 12]], [`Te deben pagar <strong>${$f(t)}</strong> más en el mes.`, pos(v.a) + pos(v.b) > 52 ? 'Son más de 12 por semana: pasa el límite legal.' : '']); },
    claves: [/horas? (extra|suplementaria)|extraordinaria/], desdeTexto: h => ({ s: primero(h), a: h.horas })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 18, titulo: 'Recargo por trabajo nocturno', corto: '25% más entre las 19:00 y las 6:00.',
    desc: 'Calcula el recargo del 25% por las horas que trabajas de noche dentro de tu jornada normal.',
    fuentes: [F.codigo], ayuda: 'La jornada nocturna va de 7 de la noche a 6 de la mañana y se paga con 25% más que la de día. Si además son horas extra, llevan el recargo de las suplementarias o extraordinarias.',
    campos: [din('s', 'Sueldo por mes', 600), num('h', 'Horas de noche por turno', 8, 'horas'), num('k', 'Noches en el mes', 22, 'noches')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const q = pos(v.h) * pos(v.k), t = v.s / 240 * 0.25 * q; return salida('Recargo del mes', t, [['Horas de noche', q, 'num', 'horas'], ['Recargo por hora', v.s / 960], ['Sueldo con recargo', v.s + t]], `Te corresponden <strong>${$f(t)}</strong> más por mes.`); },
    claves: [/noctur|de noche/], desdeTexto: conS
  });

  T({
    id: 'feriado-trabajado', prioridad: 19, titulo: 'Trabajar un feriado o un domingo', tituloCorto: 'Feriado trabajado', corto: 'Se paga con 100% de recargo.',
    desc: 'Calcula cuánto te deben pagar si trabajas un feriado, un sábado o un domingo que era tu descanso.',
    fuentes: [F.extras, F.codigo], ayuda: 'Las horas trabajadas en un día de descanso obligatorio llevan 100% de recargo sobre la hora común, que es el sueldo dividido para 240.',
    campos: [din('s', 'Sueldo por mes', 600), num('h', 'Horas trabajadas', 8, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el sueldo y las horas.'); const t = v.s / 120 * v.h; return salida('Te pagan por ese día', t, [['Por hora', v.s / 120], ['Menos IESS', t * (1 - IE)]], `Por ${n(v.h)} horas corresponden <strong>${$f(t)}</strong>, aparte de tu sueldo.`); },
    claves: [/(trabaj|pag).*(feriado|domingo)|feriado trabajado/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'decimo-tercero', prioridad: 13, titulo: 'Calculadora de décimo tercer sueldo', tituloCorto: 'Décimo tercero', corto: 'El bono navideño, completo o proporcional.',
    desc: 'Calcula tu décimo tercer sueldo o bono navideño según lo que ganaste entre diciembre y noviembre.',
    fuentes: [F.decimos, F.ley], ayuda: `Es la doceava parte de todo lo que ganaste del 1 de diciembre al 30 de noviembre, con horas extra y comisiones. No entran las utilidades, los fondos de reserva ni los décimos. Se paga hasta el 24 de diciembre. ${LEY}`,
    campos: [din('s', 'Sueldo por mes', 700), num('k', 'Meses trabajados en el período', 12, 'meses'), din('x', 'Horas extra y comisiones de todo el período', 0), conDescuento()],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const k = Math.min(12, pos(v.k)), b = (v.s * k + pos(v.x)) / 12, t = conLey(b, v.ley); return salida('Tu décimo tercero', t, [['Ganado en el período', b * 12], v.ley === 'si' ? ['Aporte al IESS', t - b] : ['Si se aplica el nuevo aporte', b * (1 - IE)], ['Si lo cobras cada mes', conLey(v.s / 12, v.ley)]], `Te corresponden <strong>${$f(t)}</strong>. Se paga hasta el 24 de diciembre.`); },
    claves: [/decimo terc|decimo 13|bono navide|decimo.*navidad|aguinaldo/], desdeTexto: h => ({ s: h.montos.find(x => x > 20), k: h.meses })
  });

  T({
    id: 'decimo-cuarto', prioridad: 12, titulo: 'Calculadora de décimo cuarto sueldo', tituloCorto: 'Décimo cuarto', corto: 'El bono escolar, según tu región.',
    desc: 'Calcula tu décimo cuarto sueldo o bono escolar según los meses trabajados y la región donde trabajas.',
    fuentes: [F.decimos, F.sbu, F.ley], ayuda: `Es un salario básico completo (${$f(D.sbu)} en 2027), ganes lo que ganes. En la Costa y Galápagos el período va de marzo a febrero y se paga hasta el 15 de marzo. En la Sierra y la Amazonía va de agosto a julio y se paga hasta el 15 de agosto. ${LEY}`,
    campos: [region(), num('k', 'Meses trabajados en el período', 12, 'meses'), num('h', 'Horas por semana', 40, 'horas'), conDescuento()],
    calcular(v) { const k = Math.min(12, pos(v.k)), h = Math.min(40, pos(v.h)); if (!(k && h)) return error('Completa los meses y las horas.'); const b = D.sbu * k / 12 * h / 40, t = conLey(b, v.ley), c = v.r === 'costa'; return salida('Tu décimo cuarto', t, [['Se paga hasta', c ? '15 de marzo' : '15 de agosto', 'texto'], ['Período', c ? '1 de marzo al último día de febrero' : '1 de agosto al 31 de julio', 'texto'], v.ley === 'si' ? ['Aporte al IESS', t - b] : ['Si se aplica el nuevo aporte', b * (1 - IE)]], `Te corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/decimo cuart|decimo 14|bono escolar/], desdeTexto: h => ({ r: deRegion(h), k: h.meses })
  });

  T({
    id: 'decimos-mensualizados', prioridad: 15, titulo: 'Décimos cada mes o acumulados', tituloCorto: 'Mensualizar los décimos', corto: 'Cuánto cambia tu mes y tu año.',
    desc: 'Compara cobrar los décimos cada mes o acumularlos y mira cuánto te sumarían al sueldo.',
    fuentes: [F.decimos, F.ley], ayuda: `Mensualizados, cobras cada mes una doceava parte de tu sueldo y una doceava parte del salario básico. En el año suman lo mismo: cambia cuándo los recibes. La elección se pide por escrito a la empresa. ${LEY}`,
    campos: [din('s', 'Sueldo por mes', 700), pct('t', 'Interés anual de tu ahorro o de tu deuda', 5), conDescuento()],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const m = conLey((v.s + D.sbu) / 12, v.ley); return salida('Te suman por mes', m, [['Décimo tercero del mes', conLey(v.s / 12, v.ley)], ['Décimo cuarto del mes', conLey(D.sbu / 12, v.ley)], ['Total del año, de las dos formas', m * 12], ['Lo que ganas si guardas cada cuota', m * 12 * pos(v.t) / 100 * 5.5 / 12]], [`Cada mes recibirías <strong>${$f(m)}</strong> más.`, 'Si te cuesta ahorrar, acumulados funcionan como un ahorro forzado. Si tienes deudas caras, conviene cobrarlos cada mes y pagarlas.']); },
    claves: [/mensualiz|acumul.*decimo|\bdecimos\b/], desdeTexto: conS
  });

  T({
    id: 'fondos-de-reserva', prioridad: 14, titulo: 'Calculadora de fondos de reserva', tituloCorto: 'Fondos de reserva', corto: '8,33% desde el mes 13.',
    desc: 'Calcula cuánto te corresponde de fondos de reserva por mes y cuánto juntas si los acumulas en el IESS.',
    fuentes: [F.decimos], ayuda: 'Los paga la empresa desde el mes 13 de trabajo con el mismo empleador: 8,33% de tu remuneración. Puedes cobrarlos en el rol o acumularlos en tu cuenta del IESS. El rendimiento es un supuesto que puedes cambiar.',
    campos: [din('s', 'Sueldo por mes', 700), num('y', 'Años que los acumulas', 3, 'años'), pct('t', 'Rendimiento por año', 5)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const m = v.s * 0.0833, k = entero(v.y) * 12, i = pos(v.t) / 1200, a = i ? m * (Math.pow(1 + i, k) - 1) / i : m * k; return salida('Por mes', m, [['Por año', m * 12], [`Acumulado en ${n(k / 12)} años`, a], ['De eso, rendimiento', a - m * k]], `Te corresponden <strong>${$f(m)}</strong> por mes si ya pasaste el primer año.`); },
    claves: [/fondos? de reserva/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'utilidades', prioridad: 13, titulo: 'Calculadora de utilidades', tituloCorto: 'Utilidades', corto: 'Tu parte del 15% de la empresa.',
    desc: 'Estima cuánto te toca de las utilidades de tu empresa según los días trabajados y tus cargas familiares.',
    fuentes: [F.utilidades], ayuda: `La empresa reparte el 15% de su utilidad: 10% según los días que trabajó cada uno y 5% según las cargas familiares (cónyuge o conviviente, hijos menores de 18 e hijos con discapacidad). Lo máximo por persona son 24 salarios básicos: ${$f(D.sbu26 * 24)} para las utilidades de 2026. Se pagan hasta el 15 de abril. Para estimar, suponemos que tus compañeros trabajaron todo el año.`,
    campos: [din('u', 'Utilidad de la empresa en el año', 200000), num('k', 'Trabajadores', 40), num('d', 'Días que trabajaste en el año', 360, 'días'), num('c', 'Tus cargas familiares', 2), num('p', 'Cargas promedio de tus compañeros', 1.5)],
    calcular(v) {
      const k = entero(v.k), d = Math.min(360, pos(v.d)); if (!(v.u > 0 && k && d)) return error('Completa la utilidad, los trabajadores y tus días.'); const o = (k - 1) * 360, a = v.u * 0.1 * d / (d + o), c = entero(v.c), q = d * c + o * pos(v.p), b = q ? v.u * 0.05 * d * c / q : 0, tope = D.sbu26 * 24, t = Math.min(tope, a + b);
      return salida('Te tocarían cerca de', t, [['Por tus días (10%)', a], ['Por tus cargas (5%)', b], ['Reparto total de la empresa', v.u * 0.15], ['Tope por persona', tope]], [`Recibirías cerca de <strong>${$f(t)}</strong>.`, a + b > tope ? 'Llegas al tope: lo que sobra va a la seguridad social.' : '']);
    },
    claves: [/utilidad/], desdeTexto: h => ({ u: primero(h) })
  });

  T({
    id: 'salario-digno', prioridad: 19, titulo: 'Compensación por salario digno', tituloCorto: 'Salario digno', corto: 'Si ganaste menos que lo necesario.',
    desc: 'Revisa si tus ingresos de 2025 llegaron al salario digno y qué compensación pudo tocarte.',
    fuentes: [F.digno], ayuda: `El salario digno de 2025 fue de ${$f(D.digno)} por mes. Se compara con tu sueldo más la doceava parte de los décimos, comisiones, utilidades y fondos de reserva. La diferencia la paga la empresa solo si tuvo utilidades. El de 2026 se publica en 2027.`,
    campos: [din('s', 'Sueldo por mes en 2025', 470), siNo('f', '¿Tenías fondos de reserva?'), din('u', 'Utilidades y comisiones del año', 0), num('k', 'Meses trabajados', 12, 'meses')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const m = v.s + v.s / 12 + 470 / 12 + (v.f === 'si' ? v.s * 0.0833 : 0) + pos(v.u) / Math.max(1, pos(v.k)), d = pos(D.digno - m); return salida('Compensación por el año', d * Math.min(12, pos(v.k)), [['Tu ingreso mensual completo', m], ['Salario digno de 2025', D.digno], ['Diferencia por mes', d]], d ? `Te faltaban <strong>${$f(d)}</strong> por mes para llegar.` : 'Con esos datos ya llegabas al salario digno, así que no hay compensación.'); },
    claves: [/salario digno/], desdeTexto: conS
  });

  T({
    id: 'sueldo-anual', prioridad: 16, titulo: 'Cuánto ganas en un año', tituloCorto: 'Sueldo anual', corto: 'Con décimos, fondos y vacaciones.',
    desc: 'Suma los doce sueldos, los dos décimos y los fondos de reserva para saber cuánto ganas de verdad en el año.',
    fuentes: [F.decimos, F.iess], ayuda: 'Suma lo que recibes después del IESS y de la renta, más los dos décimos y los fondos de reserva si ya pasaste el primer año. No incluye utilidades.',
    campos: [din('s', 'Sueldo por mes', 800), siNo('f', '¿Más de un año en la empresa?', 'si'), conDescuento()],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const r = rentaEmpleado(v.s, 0, 0).x, l = v.s * 12 * (1 - IE) - r, d = conLey(v.s + D.sbu, v.ley), f = v.f === 'si' ? v.s * 12 * 0.0833 : 0, t = l + d + f; return salida('Recibes en el año', t, [['Sueldos, menos IESS y renta', l], ['Los dos décimos', d], f && ['Fondos de reserva', f], ['Promedio por mes', t / 12]], `En el año recibes <strong>${$f(t)}</strong>, el equivalente a ${$f(t / 12)} por mes.`, { barra: [['Sueldos', l, COR.a], ['Décimos', d, COR.c], ['Fondos', f, COR.d]] }); },
    claves: [/(sueldo|gano|ganas).*(anual|al ano|en un ano)/], desdeTexto: conS
  });

  T({
    id: 'sueldo-proporcional', prioridad: 21, titulo: 'Sueldo de un mes incompleto', tituloCorto: 'Días trabajados', corto: 'Cuando entras, sales o faltas.',
    desc: 'Calcula cuánto te pagan si trabajaste solo una parte del mes, porque entraste, saliste o faltaste.',
    fuentes: [F.codigo, F.iess], ayuda: 'El mes se cuenta de 30 días. Se multiplica el valor del día por los días que correspondan, con sus descansos.',
    campos: [din('s', 'Sueldo por mes', 700), num('d', 'Días a pagar', 18, 'días')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const d = Math.min(30, pos(v.d)), t = v.s * d / 30; return salida('Te pagan', t, [['Valor del día', v.s / 30], ['Menos IESS', t * (1 - IE)], ['Días que no se pagan', 30 - d, 'num']], `Por ${n(d)} días corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/dias trabajados|proporcional|mes incompleto/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'vacaciones', prioridad: 10, titulo: 'Calculadora de vacaciones', tituloCorto: 'Vacaciones', corto: '15 días y uno más por año desde el sexto.',
    desc: 'Mira cuántos días de vacaciones te corresponden según tu antigüedad y cuánto dinero representan.',
    fuentes: [F.vacaciones], ayuda: 'Son 15 días seguidos por año, con fines de semana incluidos. Después de cinco años en la misma empresa sumas un día por cada año, hasta 15 más. Puedes acumularlas hasta tres años.',
    campos: [dt('a', 'Fecha de ingreso', '2018-05-02'), dt('b', 'Calcular al', FIN), din('s', 'Sueldo por mes', 700)],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || b <= a) return error('Revisa las fechas.'); const t = antiguedad(a, b); if (t.y < 1) return salida('Días ganados hasta hoy', 15 * t.t, [['Cumples el año el', fecha(new Date(a.getFullYear() + 1, a.getMonth(), a.getDate())), 'texto']], 'Las vacaciones completas se toman al cumplir un año. Si sales antes, te pagan la parte proporcional.', { f: 'num', u: 'días' }); const d = diasVacaciones(t.y); return salida('Días por año', d, [['Años en la empresa', t.y, 'num'], ['Días extra por antigüedad', d - 15, 'num'], pos(v.s) && ['Lo que valen', v.s / 30 * d]], `Con ${t.y} años te corresponden <strong>${d} días</strong> por año.`, { f: 'num', u: 'días' }); },
    claves: [/vacacion/], desdeTexto: conS
  });

  T({
    id: 'vacaciones-no-gozadas', prioridad: 15, titulo: 'Pago de vacaciones no tomadas', tituloCorto: 'Vacaciones no tomadas', corto: 'La veinticuatroava parte de lo ganado.',
    desc: 'Calcula cuánto te deben por las vacaciones que no tomaste al salir de la empresa.',
    fuentes: [F.vacaciones], ayuda: 'Se suma lo que ganaste en el año, con horas extra y comisiones pero sin los décimos, y se divide para 24. Si tienes más de cinco años, se agregan los días extra.',
    campos: [din('s', 'Sueldo por mes', 700), din('x', 'Horas extra y comisiones por año', 0), num('k', 'Meses sin vacaciones', 18, 'meses'), num('e', 'Días extra por antigüedad, por año', 0, 'días')],
    calcular(v) { if (!(v.s > 0 && v.k > 0)) return error('Completa el sueldo y los meses.'); const y = v.s * 12 + pos(v.x), u = y / 24 * (1 + pos(v.e) / 15), t = u * v.k / 12; return salida('Te deben', t, [['Por cada año', u], ['Días', (15 + pos(v.e)) * v.k / 12, 'num']], [`Por ${n(v.k)} meses corresponden <strong>${$f(t)}</strong>.`, v.k > 36 ? 'Más de tres años acumulados: la ley limita hasta dónde se guardan. Consulta en el Ministerio del Trabajo.' : '']); },
    claves: [/vacaciones.*(no|pend|deb|pag)/], desdeTexto: h => ({ s: primero(h), k: h.meses })
  });

  const mesesDespido = t => t <= 3 ? 3 : Math.min(25, Math.ceil(t - 1e-9));
  const fechas = (v) => { const a = parse(v.a), b = parse(v.b); return a && b && b > a ? { a, b, t: antiguedad(a, b) } : null; };
  T({
    id: 'despido', prioridad: 12, titulo: 'Calculadora de despido intempestivo', tituloCorto: 'Despido intempestivo', corto: 'Indemnización, desahucio y todo lo pendiente.',
    desc: 'Calcula la liquidación si te despiden sin causa: indemnización, bonificación por desahucio, décimos, vacaciones y días trabajados.',
    fuentes: [F.despido, F.renuncia, F.codigo], ayuda: 'La indemnización es de 3 sueldos hasta los 3 años. Con más tiempo es un sueldo por año, hasta 25, y la fracción cuenta como año completo. El desahucio suma 25% del último sueldo por cada año completo. Se agregan los décimos y vacaciones del período en curso, si no los cobras cada mes. El período de prueba de 3 meses no tiene indemnización.',
    campos: [din('s', 'Último sueldo', 700), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN), region(), siNo('m', '¿Cobrabas los décimos cada mes?')],
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const prueba = dias(f.a, f.b) <= 90, i = prueba ? 0 : v.s * mesesDespido(f.t.t), de = v.s * 0.25 * f.t.y, p = pendientes(v.s, f.a, f.b, v.r), d = v.m === 'si' ? 0 : p.d13 + p.d14, t = i + de + p.sueldo + d + p.vac;
      return salida('Liquidación aproximada', t, [['Indemnización por despido', i], ['Desahucio', de], ['Sueldo del mes', p.sueldo], d && ['Décimo tercero proporcional', p.d13], d && ['Décimo cuarto proporcional', p.d14], ['Vacaciones del año en curso', p.vac]], [`Te corresponden cerca de <strong>${$f(t)}</strong>, antes del aporte al IESS del último sueldo.`, prueba ? 'Estabas en período de prueba: no hay indemnización.' : `La indemnización equivale a ${mesesDespido(f.t.t)} sueldos.`, 'Si te quedaban vacaciones de otros años, súmalas aparte.'], { barra: [['Indemnización', i, COR.b], ['Desahucio', de, COR.c], ['Pendientes', t - i - de, COR.a]] });
    },
    claves: [/desp(ido|idieron|iden|edir)|indemniza|me botaron|liquidacion/], desdeTexto: conS
  });

  T({
    id: 'renuncia', prioridad: 11, titulo: 'Liquidación por renuncia', corto: 'Desahucio, décimos y vacaciones.',
    desc: 'Calcula cuánto te deben pagar si renuncias, con el 25% por año de la bonificación por desahucio.',
    fuentes: [F.renuncia], ayuda: 'Si avisas por escrito con 15 días de anticipación te corresponde la bonificación por desahucio: 25% del último sueldo por cada año completo. También los décimos y vacaciones en proporción. La empresa tiene 15 días desde el aviso para pagarte.',
    campos: [din('s', 'Último sueldo', 700), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN), region(), siNo('m', '¿Cobrabas los décimos cada mes?')],
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const de = v.s * 0.25 * f.t.y, p = pendientes(v.s, f.a, f.b, v.r), d = v.m === 'si' ? 0 : p.d13 + p.d14, t = de + p.sueldo + d + p.vac;
      return salida('Liquidación aproximada', t, [[`Desahucio, ${f.t.y} años`, de], ['Sueldo del mes', p.sueldo], d && ['Décimo tercero proporcional', p.d13], d && ['Décimo cuarto proporcional', p.d14], ['Vacaciones del año en curso', p.vac]], [`Te corresponden cerca de <strong>${$f(t)}</strong>.`, 'Si te quedaban vacaciones de otros años, súmalas aparte.']);
    },
    claves: [/renunci|desahucio/], desdeTexto: conS
  });

  T({
    id: 'despido-ineficaz', prioridad: 17, titulo: 'Despido por embarazo o discriminación', tituloCorto: 'Despido por embarazo', corto: 'Un año de sueldo más.',
    desc: 'Calcula la indemnización adicional si te despiden por embarazo, maternidad, discapacidad, discriminación o ser dirigente sindical.',
    fuentes: [F.renuncia, F.codigo], ayuda: 'A la indemnización por despido y al desahucio se suman 12 sueldos en casos de embarazo o maternidad, dirigencia sindical o discriminación, y 18 sueldos si la persona tiene discapacidad. El plazo para reclamar que te devuelvan el puesto es muy corto: consulta de inmediato.',
    campos: [din('s', 'Último sueldo', 700), num('y', 'Años en la empresa', 4, 'años'), op('q', 'Motivo', 'e', [['e', 'Embarazo o maternidad'], ['g', 'Dirigente sindical'], ['x', 'Discriminación'], ['d', 'Discapacidad']])],
    calcular(v) { if (!(v.s > 0 && v.y >= 0)) return error('Completa el sueldo y los años.'); const k = v.q === 'd' ? 18 : 12, i = v.s * mesesDespido(v.y), de = v.s * 0.25 * entero(v.y); return salida('Total sin décimos ni vacaciones', v.s * k + i + de, [[`Indemnización adicional, ${k} sueldos`, v.s * k], ['Indemnización por despido', i], ['Desahucio', de]], `Te corresponderían cerca de <strong>${$f(v.s * k + i + de)}</strong>, más lo pendiente.`); },
    claves: [/desp.*(embaraz|discapac|discrimin|sindic)|embaraz.*desp/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'jornada-parcial', prioridad: 17, titulo: 'Sueldo de medio tiempo', tituloCorto: 'Medio tiempo', corto: 'Mínimo, décimos e IESS en proporción.',
    desc: 'Calcula el sueldo mínimo por trabajar menos de 40 horas por semana, con décimos y aporte al IESS.',
    fuentes: [F.sbu, F.decimos], ayuda: 'Se paga en proporción a 40 horas por semana. El décimo cuarto también es proporcional. Los demás derechos son los mismos: IESS desde el primer día, vacaciones y décimo tercero.',
    campos: [num('h', 'Horas por semana', 20, 'horas')],
    calcular(v) { const h = Math.min(40, pos(v.h)); if (!h) return error('Escribe las horas.'); const s = D.sbu * h / 40; return salida('Sueldo mínimo', s, [['Recibes, menos IESS', s * (1 - IE)], ['Décimo tercero al año', s], ['Décimo cuarto al año', s], ['Fondos de reserva por mes, desde el segundo año', s * 0.0833]], `Por ${n(h)} horas no te pueden pagar menos de <strong>${$f(s)}</strong>.`); },
    claves: [/medio tiempo|tiempo parcial|jornada parcial/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'licencia-maternidad', prioridad: 16, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: '12 semanas con el sueldo completo.',
    desc: 'Calcula cuándo termina tu licencia de maternidad, quién te paga cada parte y hasta cuándo dura el permiso de lactancia.',
    fuentes: [F.licencias, F.issa], ayuda: 'Son 12 semanas con sueldo completo: el IESS paga 75% y la empresa 25%. En parto múltiple se suman 10 días. El IESS pide 12 meses de aportes. Después hay dos horas diarias de lactancia hasta que el bebé cumple 12 meses. Hay una sentencia que amplía el plazo a 14 semanas para casos puntuales: pregunta en el IESS si te alcanza.',
    campos: [dt('a', 'Inicio de la licencia', '2027-02-01'), din('s', 'Sueldo por mes', 700), siNo('m', '¿Parto múltiple?')],
    calcular(v) { const a = parse(v.a); if (!a || !(v.s > 0)) return error('Completa la fecha y el sueldo.'); const k = 84 + (v.m === 'si' ? 10 : 0), t = v.s / 30 * k; return salida('Tu licencia termina el', fecha(mas(a, k - 1)), [['Días', k, 'num'], ['Total que recibes', t], ['Paga el IESS (75%)', t * 0.75], ['Paga la empresa (25%)', t * 0.25]], `Vuelves el <strong>${fecha(mas(a, k))}</strong>.`, { f: 'texto' }); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: conS
  });

  const PAT = { n: ['Parto normal', 15], c: ['Cesárea o parto múltiple', 20], p: ['Bebé prematuro', 23], g: ['Enfermedad grave o discapacidad severa', 25] };
  T({
    id: 'licencia-paternidad', prioridad: 17, titulo: 'Licencia de paternidad', corto: 'De 15 a 25 días con sueldo.',
    desc: 'Mira cuántos días de licencia tiene el padre según el parto y qué día vuelve al trabajo.',
    fuentes: [F.licencias], ayuda: 'La licencia con sueldo es de 15 días. Sube a 20 por cesárea o parto múltiple, a 23 si el bebé es prematuro y a 25 si nace con una enfermedad grave.',
    campos: [dt('a', 'Nacimiento', '2027-02-01'), op('q', 'Situación', 'n', Object.entries(PAT).map(([k, x]) => [k, x[0]])), din('s', 'Sueldo por mes', 700)],
    calcular(v) { const a = parse(v.a), k = PAT[v.q][1]; if (!a) return error('Escribe la fecha.'); return salida('Días de licencia', k, [['Último día', fecha(mas(a, k - 1)), 'texto'], ['Vuelves el', fecha(mas(a, k)), 'texto'], pos(v.s) && ['Sueldo de esos días', v.s / 30 * k]], `Tienes <strong>${k} días</strong> pagados.`, { f: 'num', u: 'días' }); },
    claves: [/paternidad/]
  });

  T({
    id: 'permiso-lactancia', prioridad: 22, titulo: 'Permiso de lactancia', corto: 'Dos horas por día durante 15 meses.',
    desc: 'Calcula hasta cuándo tienes las dos horas de lactancia y cuántas horas suman en total.',
    fuentes: [{ t: 'Primicias: maternidad y lactancia en la Ley de Cuidado Humano', url: 'https://primicias.ec/noticias/economia/maternidad-lactancia-ley-cuidado-humano' }], ayuda: 'Son dos horas por día, pagadas, durante 15 meses desde que termina la licencia de maternidad. Hasta 2023 eran hasta los 12 meses del bebé, y algunas páginas todavía lo dicen así.',
    campos: [dt('a', 'Nacimiento del bebé', '2027-02-01'), num('d', 'Días que trabajas por semana', 5, 'días'), num('k', 'Días de licencia de maternidad', 84, 'días')],
    calcular(v) { const a = parse(v.a); if (!a) return error('Escribe la fecha.'); const i = mas(a, pos(v.k)), f = new Date(i.getFullYear(), i.getMonth() + 15, i.getDate()), w = pos(dias(i, f)) / 7, h = w * Math.min(7, pos(v.d)) * 2; return salida('Termina el', fecha(f), [['Semanas de permiso', w, 'num'], ['Horas en total', Math.round(h), 'num'], ['Equivale a jornadas de 8 horas', Math.round(h / 8), 'num']], `Tienes dos horas por día hasta el <strong>${fecha(f)}</strong>.`, { f: 'texto' }); },
    claves: [/lactancia/]
  });

  T({
    id: 'costo-empleado', cat: 'negocios', prioridad: 9, titulo: 'Cuánto cuesta un empleado en Ecuador', tituloCorto: 'Costo de un empleado', corto: 'Sueldo, IESS, décimos, fondos y vacaciones.',
    desc: 'Calcula el costo real por mes de contratar a una persona, con aporte patronal, décimos, fondos de reserva y vacaciones.',
    fuentes: [F.iess, F.decimos, F.vacaciones, F.ley], ayuda: `La empresa aporta 11,15% al IESS. No sumamos el 1% para el IECE y el SECAP que suele figurar en la planilla: súmalo si te lo cobran. También paga los dos décimos, las vacaciones y, desde el mes 13, los fondos de reserva. El desahucio es una reserva: 25% de un sueldo por año. ${LEY}`,
    campos: [din('s', 'Sueldo por mes', 600), siNo('f', '¿Más de un año en la empresa?'), siNo('x', '¿Guardar para el desahucio?', 'si'), siNo('ley', '¿Sumar el nuevo aporte sobre los décimos?', D.leyDecimos)],
    calcular(v) {
      if (!(v.s > 0)) return sinSueldo(); const ap = v.s * 0.1115, d = (v.s + D.sbu) / 12, l = v.ley === 'si' ? d * 0.1115 : 0, va = v.s / 24, f = v.f === 'si' ? v.s * 0.0833 : 0, x = v.x === 'si' ? v.s * 0.25 / 12 : 0, t = v.s + ap + d + l + va + f + x;
      return salida('Costo por mes', t, [['Aporte patronal (11,15%)', ap], ['Décimos', d], l && ['Aporte sobre los décimos', l], ['Vacaciones', va], f && ['Fondos de reserva', f], x && ['Reserva para desahucio', x], ['Costo por año', t * 12]], `Un sueldo de ${$f(v.s)} te cuesta <strong>${$f(t)}</strong> por mes, un ${n((t / v.s - 1) * 100, 0)}% más.`, { barra: [['Sueldo', v.s, COR.a], ['IESS', ap + l, COR.b], ['Décimos', d, COR.c], ['Vacaciones y reservas', va + f + x, COR.d]] });
    },
    claves: [/(costo|cuesta|contratar).*(emplead|trabajador)/], desdeTexto: conS
  });

  T({
    id: 'trabajo-domestico', prioridad: 14, titulo: 'Sueldo y costo de una trabajadora del hogar', tituloCorto: 'Trabajo del hogar', corto: 'Por mes o por días.',
    desc: 'Calcula el sueldo mínimo, el aporte al IESS y el costo total de contratar trabajo remunerado del hogar.',
    fuentes: [F.sbu, F.iess, F.decimos], ayuda: 'Quien trabaja en una casa tiene los mismos derechos que cualquier trabajador: salario básico, IESS desde el primer día, décimos, vacaciones y fondos de reserva. Aquí la proporción sale de los días de 8 horas por semana sobre cinco. El aporte del empleador se calcula al 11,15%.',
    campos: [num('d', 'Días por semana', 5, 'días'), din('s', 'Sueldo acordado (vacío: el mínimo)', '')],
    calcular(v) { const d = Math.min(5, pos(v.d)); if (!d) return error('Escribe los días.'); const m = D.sbu * d / 5, s = v.s > 0 ? v.s : m, ap = s * 0.1115, dc = s / 12 + D.sbu * d / 5 / 12, va = s / 24; return salida('Costo por mes para el hogar', s + ap + dc + va, [['Sueldo', s], ['Aporte del empleador', ap], ['Décimos', dc], ['Vacaciones', va], ['La persona recibe, menos IESS', s * (1 - IE)]], s < m ? `Ese sueldo está por debajo del mínimo, que sería <strong>${$f(m)}</strong>.` : `El costo real es <strong>${$f(s + ap + dc + va)}</strong> por mes. Desde el segundo año suma los fondos de reserva.`); },
    claves: [/domestic|trabajadora del hogar|empleada/], desdeTexto: h => ({ s: primero(h) })
  });

  /* % del ingreso neto [0 a 2 años, 3 o más]. Los niveles altos con dos o más hijos no se pudieron confirmar */
  const ALI = [[1.25, [28.12, 29.49], [39.71, 43.13], [52.18, 54.23]], [3, [34.84, 36.96], [47.45, 49.51], [47.45, 49.51]], [4, [38.49, 40.83]], [6.5, [39.79, 42.21]], [9, [41.14, 43.64]], [Infinity, [42.53, 45.12]]];
  T({
    id: 'pension-alimenticia', prioridad: 13, titulo: 'Calculadora de pensión alimenticia', tituloCorto: 'Pensión alimenticia', corto: 'Mínimo según la tabla oficial.',
    desc: 'Calcula la pensión alimenticia mínima según el ingreso de quien paga, el número de hijos y su edad.',
    fuentes: [F.alimentos], ayuda: 'Usa los porcentajes de la tabla de 2026, vigente hasta que salga la de 2027, sobre el ingreso después del aporte al IESS. El nivel sale de cuántos salarios básicos gana la persona. Si hay hijos de distintas edades se aplica el porcentaje de la edad mayor. Es el mínimo: el juez puede fijar más. Además se pagan dos pensiones extra al año.',
    campos: [din('s', 'Ingreso por mes, antes del IESS', 700), siNo('i', '¿Aporta al IESS?', 'si'), op('h', 'Hijos', '1', [['1', 'Uno'], ['2', 'Dos'], ['3', 'Tres o más']]), op('e', 'Edad del hijo mayor', '1', [['0', 'De 0 a 2 años'], ['1', '3 años o más']])],
    calcular(v) {
      if (!(v.s > 0)) return error('Escribe el ingreso.'); const b = v.s * (v.i === 'si' ? 1 - IE : 1), k = v.s / D.sbu, N = ALI.findIndex(x => k <= x[0]), q = ALI[N][+v.h]; if (!q) return error(`Para ingresos de más de ${$f(D.sbu * 3)} con dos o más hijos no pudimos confirmar el porcentaje. Consulta la tabla del Ministerio de Desarrollo Humano.`);
      const p = q[+v.e], x = b * p / 100, hijos = +v.h; return salida('Pensión mínima por mes', x, [['Nivel de la tabla', N + 1, 'num'], ['Porcentaje', p, 'pct'], ['Ingreso después del IESS', b], hijos > 1 && [hijos > 2 ? 'Por hijo, si son tres' : 'Por hijo', x / hijos], ['Total del año, con dos pensiones extra', x * 14]], `La pensión mínima sería de <strong>${$f(x)}</strong> por mes, para todos los hijos juntos.`);
    },
    claves: [/aliment(o|icia)|manutencion/], desdeTexto: h => ({ s: primero(h), h: h.hijos ? String(Math.min(3, h.hijos)) : undefined })
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 20, titulo: 'Aumento de sueldo contra la inflación', tituloCorto: 'Aumento de sueldo', corto: 'Si ganas o pierdes poder de compra.',
    desc: 'Compara tu aumento con la suba de los precios y mira cuánto más recibes de verdad.',
    fuentes: [F.inec, F.iess], ayuda: `La inflación anual a noviembre de 2026 fue de ${n(D.inflacion)}%, según el INEC. Si tu último aumento fue hace más tiempo, suma la inflación de todo ese período.`,
    campos: [din('a', 'Sueldo anterior', 700), din('b', 'Sueldo nuevo', 730), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos sueldos.'); const p = (v.b / v.a - 1) * 100, q = v.a * (1 + pos(v.i) / 100), r = (v.b / q - 1) * 100; return salida('Aumento real', r, [['Aumento en el papel', p, 'pct'], ['Sueldo para empatar', q], ['Recibes más por mes, menos IESS', (v.b - v.a) * (1 - IE)]], r >= 0 ? `Compras un <strong>${n(r, 1)}%</strong> más que antes.` : `Aunque ganas más dólares, compras un <strong>${n(-r, 1)}%</strong> menos.`, { f: 'pct' }); },
    claves: [/aumento|subi.*sueldo/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'dos-ofertas', prioridad: 21, titulo: 'Comparar dos ofertas de trabajo', tituloCorto: 'Dos ofertas', corto: 'Con IESS y décimos contra sin nada.',
    desc: 'Compara un trabajo con afiliación y décimos contra otro que paga más pero sin beneficios.',
    fuentes: [F.decimos, F.iess], ayuda: 'Al trabajo con afiliación se le resta el IESS y la renta, y se le suman los décimos y los fondos de reserva desde el segundo año. Al otro se le resta lo que pagarías por afiliarte por tu cuenta (17,6%), si lo eliges. También se descuenta el transporte.',
    campos: [din('a', 'Oferta con IESS y décimos', 700), din('b', 'Oferta sin beneficios', 850), din('ta', 'Transporte por mes, primera', 40), din('tb', 'Transporte por mes, segunda', 40), siNo('v', '¿Te afiliarías por tu cuenta en la segunda?')],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa las dos ofertas.'); const x = v.a * (1 - IE) - rentaEmpleado(v.a, 0, 0).x / 12 + (v.a + D.sbu) / 12 - pos(v.ta), y = v.b * (v.v === 'si' ? 1 - D.voluntario / 100 : 1) - pos(v.tb), d = x - y; return salida(d >= 0 ? 'La oferta con beneficios da más' : 'La oferta sin beneficios da más', Math.abs(d), [['Primera, por mes', x], ['Segunda, por mes', y], ['Primera, desde el segundo año', x + v.a * 0.0833]], `La diferencia es de <strong>${$f(Math.abs(d))}</strong> por mes, sin contar vacaciones, atención médica ni jubilación.`); },
    claves: [/oferta|dos trabajos/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
})();
