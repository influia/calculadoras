/* Chile: trabajo y sueldo. Cifras en cl.js. */
(function () {
  'use strict';
  const { $f, n, D, F, unico, topeAFP, topeAFC, topeGrat, liquido, costoEmpleador, buscar, entero, pos, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, campoAFP, COR, m0, NOTA_IMM, NOTA_UF } = window.Calc.paises.cl.util;
  const T = d => R(Object.assign({ cat: 'trabajo', prioridad: 5 }, d));
  const H = 42; // jornada legal desde el 26/4/2026
  const factorHora = h => 7 / (30 * h);
  const grat = (base, si) => si === 'no' ? 0 : Math.min(base * 0.25, topeGrat);
  const contrato = op('contrato', 'Tipo de contrato', 'indef', [['indef', 'Indefinido'], ['plazo', 'A plazo fijo o por obra']]);
  const campoPlan = num('plan', 'Valor de tu plan de isapre', 0, 'UF', 'Déjalo en 0 si estás en Fonasa.');
  const gratCampo = op('grat', '¿Te pagan gratificación mensual?', 'si', [['si', 'Sí, 25% con tope'], ['no', 'No, o ya está incluida en el monto']]);
  const filasLiquido = (r, afp) => [[`AFP ${D.afp[afp][0]} (${n(10 + D.afp[afp][1])}%)`, -r.afp], [r.salud > r.legal ? 'Isapre (tu plan)' : 'Salud (7%)', -r.salud], ['Seguro de cesantía (0,6%)', -r.afc], ['Impuesto único', -r.imp]];

  T({ id: 'sueldo-liquido', prioridad: 1, titulo: 'Sueldo líquido', corto: 'De bruto a líquido', desc: 'Cuánto recibes después de AFP, salud, seguro de cesantía e impuesto.', fuentes: [F.previred, F.imm],
    ayuda: [NOTA_UF, `Los descuentos de AFP y salud se calculan hasta ${n(D.topeAFP)} UF ($${n(topeAFP, 0)}) y el de cesantía hasta ${n(D.topeAFC, 1)} UF. Esos topes cambian en febrero.`, `La gratificación del 25% tiene un tope de ${$f(topeGrat)} al mes con el sueldo mínimo vigente.`],
    campos: [din('sueldo', 'Sueldo base', 900000), gratCampo, din('noimp', 'Colación y movilización', 60000, 'No pagan descuentos ni impuestos.'), campoAFP(), campoPlan, contrato],
    calcular(v) {
      const g = grat(v.sueldo, v.grat), imp = v.sueldo + g, r = liquido(imp, { afp: v.afp, plan: v.plan, plazo: v.contrato === 'plazo' }), neto = r.neto + pos(v.noimp);
      if (!(v.sueldo > 0)) return error('Escribe tu sueldo base.');
      return salida('Sueldo líquido', neto, [['Sueldo base', v.sueldo], g && ['Gratificación', g], ['Total imponible', imp], ...filasLiquido(r, v.afp), v.noimp > 0 && ['Colación y movilización', v.noimp]],
        [`De un total imponible de ${$f(imp)} te descuentan <strong>${$f(imp - r.neto)}</strong>, el ${n((imp - r.neto) / imp * 100, 1)}%.`, r.imp ? `Tu tramo del impuesto único es ${n(r.tasa, 1)}%, pero solo se aplica a la parte que supera el tramo anterior.` : 'Con este sueldo no pagas impuesto único: el tramo exento llega a 13,5 UTM.'],
        { barra: [['Líquido', neto, COR.a], ['AFP', r.afp, COR.d], ['Salud', r.salud, COR.c], ['Cesantía e impuesto', r.afc + r.imp, COR.b]] });
    },
    claves: [/l[ií]quido/, /descuentos? (de mi|del) sueldo/, /cu[aá]nto (me queda|recibo)/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'sueldo-bruto', prioridad: 2, titulo: 'De líquido a bruto', corto: 'Qué bruto pedir', desc: 'Qué sueldo bruto necesitas para recibir el líquido que quieres.', fuentes: [F.previred],
    ayuda: ['Busca el total imponible que, después de los descuentos, deja el líquido que escribiste. La diferencia sirve para negociar una oferta.'],
    campos: [din('neto', 'Líquido que quieres recibir', 1000000), din('noimp', 'De eso, colación y movilización', 0), campoAFP(), campoPlan, contrato],
    calcular(v) {
      const meta = v.neto - pos(v.noimp); if (!(meta > 0)) return error('Escribe el líquido que quieres recibir.');
      const o = { afp: v.afp, plan: v.plan, plazo: v.contrato === 'plazo' }, b = buscar(x => liquido(x, o).neto, meta, 0, meta * 3 + 1e7), r = liquido(b, o);
      const base = b / 1.25 * 0.25 <= topeGrat ? b / 1.25 : b - topeGrat;
      return salida('Total imponible que necesitas', b, [['Sueldo base si pagan gratificación aparte', base], ['Gratificación', b - base], ...filasLiquido(r, v.afp), v.noimp > 0 && ['Colación y movilización', v.noimp]],
        `Para recibir ${$f(v.neto)} pide <strong>${$f(b)}</strong> imponibles${v.noimp > 0 ? ` más ${$f(v.noimp)} de colación y movilización` : ''}. Pregunta siempre si la oferta incluye la gratificación.`);
    }, claves: [/bruto/, /l[ií]quido a bruto/, /imponible/], desdeTexto: h => m0(h) && { neto: m0(h) } });

  T({ id: 'impuesto-unico', prioridad: 4, titulo: 'Impuesto único al sueldo', corto: 'Impuesto de segunda categoría', desc: 'El impuesto que te descuentan cada mes según tu tramo en UTM.', fuentes: [F.previred, F.utm],
    ayuda: [`Usa la UTM de ${D.utmMes}: ${$f(D.utm)}. Los tramos van de 0% (hasta 13,5 UTM) a 40% (más de 310 UTM).`, 'La renta tributable es el sueldo imponible menos AFP, salud y seguro de cesantía.'],
    campos: [din('base', 'Renta tributable del mes', 1800000, 'El imponible menos AFP, salud y cesantía.')],
    calcular(v) {
      if (!(v.base > 0)) return error('Escribe tu renta tributable.');
      const i = unico(v.base), k = D.tramos.filter(t => v.base > t[0] * D.utm).length - 1, t = D.tramos[k], s = D.tramos[k + 1];
      return salida('Impuesto del mes', i, [['Tu tramo', t[1], 'pct'], ['Rebaja del tramo', t[2] * D.utm], ['Tasa efectiva', i / v.base * 100, 'pct'], s && ['El tramo siguiente empieza en', s[0] * D.utm]],
        t[1] ? `Se multiplica por ${n(t[1], 1)}% y se resta la rebaja. En la práctica pagas el <strong>${n(i / v.base * 100, 2)}%</strong> de tu renta.` : 'Estás en el tramo exento: no te descuentan impuesto.');
    }, claves: [/impuesto [uú]nico/, /segunda categor[ií]a/], desdeTexto: h => m0(h) && { base: m0(h) } });

  T({ id: 'gratificacion-legal', prioridad: 3, titulo: 'Gratificación legal', corto: '25% con tope', desc: 'La gratificación mensual del artículo 50 y su tope anual.', fuentes: [F.imm, F.codigo],
    ayuda: [NOTA_IMM, 'El tope anual es de 4,75 sueldos mínimos. El empleador también puede elegir el otro sistema: repartir 30% de las utilidades líquidas (artículo 47).'],
    campos: [din('sueldo', 'Lo que ganas al mes, imponible', 800000, 'Sueldo base, comisiones y horas extra.'), num('meses', 'Meses trabajados en el año', 12, 'meses')],
    calcular(v) {
      const m = Math.min(12, pos(v.meses)), a = v.sueldo * 0.25, g = Math.min(a, topeGrat);
      return salida('Gratificación al mes', g, [['25% de tu sueldo', a], ['Tope mensual', topeGrat], ['En el año', g * m]], a > topeGrat ? `El 25% daría ${$f(a)}, pero se aplica el tope: <strong>${$f(topeGrat)}</strong>. Desde un sueldo de ${$f(topeGrat * 4)} todos reciben lo mismo.` : `Recibes el 25% completo: <strong>${$f(g)}</strong> al mes.`);
    }, claves: [/gratificaci[oó]n/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'horas-extra', prioridad: 1, titulo: 'Horas extra', corto: 'Recargo del 50%', desc: 'Cuánto te deben pagar por tus horas extraordinarias.', fuentes: [F.codigo],
    ayuda: ['La hora ordinaria sale de dividir el sueldo por 30, multiplicar por 7 y dividir por las horas semanales. La extra lleva un recargo mínimo de 50%.', 'Se pueden pactar hasta 2 horas extra por día. La base es el sueldo, sin gratificación, colación ni movilización.'],
    campos: [din('sueldo', 'Sueldo base', 700000), num('horas', 'Horas extra del mes', 10, 'horas'), num('jornada', 'Jornada semanal', H, 'horas', 'El máximo legal es 42 desde abril de 2026.'), pct('recargo', 'Recargo', 50)],
    calcular(v) {
      if (!(v.jornada > 0)) return error('Escribe tus horas semanales.');
      const h = v.sueldo * factorHora(v.jornada), e = h * (1 + Math.max(50, v.recargo) / 100);
      return salida('Te pagan por horas extra', e * pos(v.horas), [['Tu hora normal', h], ['Tu hora extra', e], ['Factor sobre el sueldo', n(factorHora(v.jornada) * (1 + Math.max(50, v.recargo) / 100), 7)]],
        `Cada hora extra vale <strong>${$f(e)}</strong>. Es imponible, así que también paga AFP, salud e impuesto.`);
    }, claves: [/horas? extra/, /sobretiempo/], desdeTexto: h => m0(h) && Object.assign({ sueldo: m0(h) }, h.horas ? { horas: h.horas } : {}) });

  T({ id: 'valor-hora', prioridad: 5, titulo: 'Valor de tu hora de trabajo', corto: 'Hora, día y semana', desc: 'Cuánto vale tu hora según tu sueldo y tu jornada.', fuentes: [F.codigo],
    ayuda: ['Usa la fórmula de la Dirección del Trabajo: sueldo ÷ 30 × 7 ÷ horas semanales.'],
    campos: [din('sueldo', 'Sueldo mensual', 800000), num('jornada', 'Horas por semana', H, 'horas')],
    calcular(v) { if (!(v.jornada > 0)) return error('Escribe tus horas semanales.'); const h = v.sueldo * factorHora(v.jornada); return salida('Tu hora vale', h, [['Tu día', v.sueldo / 30], ['Tu semana', v.sueldo * 7 / 30], ['Con jornada de 40 horas', v.sueldo * factorHora(40)]], `Trabajas unas ${n(v.jornada * 30 / 7, 0)} horas al mes por ${$f(v.sueldo)}. Al bajar la jornada sin bajar el sueldo, la hora sube de valor.`); },
    claves: [/valor (de )?(la |mi )?hora/, /cu[aá]nto vale mi hora/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'jornada-40-horas', prioridad: 4, titulo: 'Ley de 40 horas', corto: 'De 42 a 40 horas', desc: 'Cuánto baja tu jornada y cuánto sube el valor de tu hora.', fuentes: [F.codigo],
    ayuda: ['La Ley 21.561 bajó la jornada a 44 horas en abril de 2024 y a 42 el 26 de abril de 2026. Llega a 40 el 26 de abril de 2028.', 'El empleador no puede bajar el sueldo por la reducción de jornada.'],
    campos: [din('sueldo', 'Tu sueldo base', 700000), num('dias', 'Días que trabajas por semana', 5, 'días')],
    calcular(v) { const d = Math.min(6, Math.max(4, v.dias || 5)), a = v.sueldo * factorHora(42), b = v.sueldo * factorHora(40);
      return salida('Tu hora con 40 semanales', b, [['Tu hora hoy, con 42', a], ['Aumento del valor de la hora', (b / a - 1) * 100, 'pct'], ['Horas por día hoy', 42 / d, 'num', 'horas'], ['Horas por día desde abril de 2028', 40 / d, 'num', 'horas'], ['Hora extra desde 2028', b * 1.5]], `Con el mismo sueldo trabajarás unas ${n(2 * 52, 0)} horas menos al año. Tu hora extra pasará de ${$f(a * 1.5)} a <strong>${$f(b * 1.5)}</strong>.`); },
    claves: [/40 horas/, /reducci[oó]n de jornada/] });

  /* Años que cuentan para la indemnización: completos, más uno si sobran más de 6 meses; tope 11 */
  const antiguedad = (a, b) => { let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate(); if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; } return { y, m, d, anos: y < 1 ? 0 : y + (m > 6 || (m === 6 && d > 0) ? 1 : 0) }; };
  const indemniza = (rem, anos) => Math.min(rem, D.topeAFP * D.uf) * Math.min(11, anos);
  /* Días corridos que representan los hábiles pendientes, contando desde el día siguiente al término (lunes a viernes) */
  const corridos = (desde, habiles, fest) => { let c = 0, h = habiles, d = mas(desde, 1); while (h > 0 && c < 400) { const w = d.getDay(); if (w && w < 6 && !fest.has(d.toDateString())) { if (h < 1) { c += h; break; } h--; } c++; d = mas(d, 1); } return c; };
  const festivos = y => new Set([y, y + 1].flatMap(k => window.Calc.paises.cl.util.feriados(k)).map(f => f[0].toDateString()));
  const CAUSAL = op('causa', 'Por qué termina el contrato', 'necesidades', [['necesidades', 'Necesidades de la empresa o desahucio (art. 161)'], ['renuncia', 'Renuncia voluntaria'], ['mutuo', 'Mutuo acuerdo o fin del plazo'], ['falta', 'Falta grave (art. 160)']]);

  T({ id: 'finiquito', prioridad: 1, titulo: 'Finiquito', corto: 'Todo lo que te deben pagar', desc: 'Indemnización, aviso, vacaciones y días pendientes en una sola cuenta.', fuentes: [F.codigo, F.uf],
    ayuda: ['La indemnización por años de servicio corresponde en despidos del artículo 161: un sueldo por año, con tope de 11 años y 90 UF por mes. La fracción superior a 6 meses cuenta como un año.', 'Las vacaciones pendientes se pagan en días corridos, contando los fines de semana y feriados desde el día siguiente al término.', 'El finiquito debe pagarse dentro de 10 días hábiles. Puedes firmarlo con reserva de derechos.'],
    campos: [dt('inicio', 'Cuándo empezaste', '2022-03-01'), dt('fin', 'Último día de trabajo', '2027-01-15'), din('sueldo', 'Última remuneración mensual', 900000, 'Con gratificación, colación y movilización. Si varía, el promedio de 3 meses.'), CAUSAL, siNo('aviso', '¿Te avisaron 30 días antes?', 'no'), num('tomados', 'Días de vacaciones que ya tomaste', 60, 'días', 'Hábiles, en toda la relación laboral.'), num('pend', 'Días trabajados sin pagar', 15, 'días')],
    calcular(v) {
      const a = parse(v.inicio), b = parse(v.fin); if (!a || !b || b <= a) return error('Revisa las fechas: el término tiene que ser posterior al inicio.');
      const t = antiguedad(a, b), si = v.causa === 'necesidades', ias = si ? indemniza(v.sueldo, t.anos) : 0, avi = si && v.aviso === 'no' ? Math.min(v.sueldo, D.topeAFP * D.uf) : 0;
      const gan = (t.y * 12 + t.m + t.d / 30) * 1.25, saldo = Math.max(0, gan - pos(v.tomados)), cor = corridos(b, saldo, festivos(b.getFullYear())), vac = cor * v.sueldo / 30, pen = v.sueldo / 30 * pos(v.pend);
      return salida('Total estimado del finiquito', ias + avi + vac + pen, [ias && [`Años de servicio (${Math.min(11, t.anos)})`, ias], avi && ['Mes de aviso', avi], [`Vacaciones: ${n(saldo, 1)} hábiles, ${n(cor, 1)} corridos`, vac], ['Días trabajados pendientes', pen]],
        [`Trabajaste ${t.y} años, ${t.m} meses y ${t.d} días.`, si ? (t.y < 1 ? 'Con menos de un año no hay indemnización por años de servicio.' : 'Si crees que el motivo no se justifica, tienes 60 días hábiles para demandar y pedir un recargo.') : 'Con esta causal no corresponde indemnización por años de servicio, pero sí las vacaciones y los días pendientes.', 'Los días trabajados llevan descuentos de AFP y salud; las indemnizaciones y las vacaciones del finiquito, no.'],
        { barra: [['Años de servicio', ias, COR.a], ['Aviso', avi, COR.b], ['Vacaciones', vac, COR.c], ['Días pendientes', pen, COR.d]].filter(x => x[1] > 0) });
    }, claves: [/finiquito/, /renunci/, /me ech/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'indemnizacion-despido', prioridad: 2, titulo: 'Indemnización por despido', corto: 'Años de servicio y recargos', desc: 'Lo que corresponde por años de servicio y cuánto sube si el despido es injustificado.', fuentes: [F.codigo, F.uf],
    ayuda: ['Un tribunal puede aumentar la indemnización: 30% si se aplicó mal el artículo 161, 50% si no se invocó causal o fue injustificado el 159, 80% si fue indebido el 160 y hasta 100% si la causal grave carecía de motivo plausible.', NOTA_UF],
    campos: [din('sueldo', 'Última remuneración mensual', 1000000), num('anos', 'Años completos', 6, 'años'), num('meses', 'Meses además de los años', 7, 'meses'), siNo('aviso', '¿Te avisaron 30 días antes?', 'no'), op('recargo', 'Si reclamas y ganas', '0', [['0', 'Sin recargo'], ['30', 'Necesidades de la empresa mal aplicadas (30%)'], ['50', 'Sin causal o injustificado (50%)'], ['80', 'Falta grave no probada (80%)'], ['100', 'Falta grave sin motivo plausible (100%)']])],
    calcular(v) {
      const y = entero(v.anos), an = y < 1 ? 0 : y + (v.meses > 6 ? 1 : 0), i = indemniza(v.sueldo, an), av = v.aviso === 'no' ? Math.min(v.sueldo, D.topeAFP * D.uf) : 0, r = i * +v.recargo / 100;
      return salida('Total por el despido', i + av + r, [[`${Math.min(11, an)} años de servicio`, i], av && ['Sustitutiva del aviso previo', av], r && [`Recargo del ${v.recargo}%`, r]], [y < 1 ? 'Con menos de un año no hay indemnización por años de servicio.' : an > 11 ? 'Se aplica el tope legal de 11 años.' : `Se cuentan ${an} años.`, v.sueldo > D.topeAFP * D.uf ? `Tu sueldo supera el tope de 90 UF, así que se calcula sobre ${$f(D.topeAFP * D.uf)}.` : 'No incluye vacaciones ni días pendientes: para eso usa la calculadora de finiquito.']);
    }, claves: [/despid/, /indemnizaci[oó]n/, /a[nñ]os de servicio/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'vacaciones', prioridad: 2, titulo: 'Días de vacaciones', corto: 'Feriado legal y progresivo', desc: 'Cuántos días hábiles te corresponden por año, con el feriado progresivo.', fuentes: [F.codigo],
    ayuda: ['Son 15 días hábiles por año, y 20 en Aysén, Magallanes y la provincia de Palena. El sábado se cuenta siempre como inhábil.', 'Después de 10 años de trabajo, con uno o más empleadores, se suma un día por cada 3 años nuevos con el empleador actual. Solo se pueden acreditar hasta 10 años con otros empleadores.'],
    campos: [num('actual', 'Años con tu empleador actual', 6, 'años'), num('otros', 'Años con empleadores anteriores', 8, 'años', 'Acreditados con certificado de cotizaciones.'), op('zona', 'Dónde trabajas', '15', [['15', 'Resto del país'], ['20', 'Aysén, Magallanes o provincia de Palena']])],
    calcular(v) { const a = pos(v.actual), o = Math.min(10, pos(v.otros)), nue = Math.max(0, a - Math.max(0, 10 - o)), p = Math.floor(nue / 3), t = +v.zona + p;
      return salida('Días hábiles al año', t, [['Feriado básico', +v.zona, 'num', 'días'], ['Feriado progresivo', p, 'num', 'días'], ['Equivale a', t / 5, 'num', 'semanas']], a < 1 ? 'El derecho nace al cumplir un año con el empleador.' : p ? `Ganaste ${p} ${p === 1 ? 'día' : 'días'} de feriado progresivo. Pídelo por escrito: no siempre es automático.` : 'Todavía no sumas días progresivos.', { f: 'num', u: 'días' }); },
    claves: [/vacaciones/, /feriado (legal|progresivo)/] });

  T({ id: 'vacaciones-proporcionales', prioridad: 4, titulo: 'Vacaciones proporcionales', corto: 'Lo que se paga al irte', desc: 'Cuánto te pagan por los días de vacaciones que no alcanzaste a tomar.', fuentes: [F.codigo],
    ayuda: ['Se ganan 1,25 días hábiles por mes trabajado. Al pagarlas se convierten a días corridos: se suman los sábados, domingos y feriados que habrían caído dentro.'],
    campos: [din('sueldo', 'Remuneración mensual', 800000), num('saldo', 'Días hábiles pendientes', 10, 'días', 'Si no lo sabes: 1,25 por cada mes trabajado, menos los que tomaste.'), dt('fin', 'Último día de trabajo', '2027-01-29')],
    calcular(v) { const b = parse(v.fin); if (!b) return error('Elige la fecha de término.'); const c = corridos(b, pos(v.saldo), festivos(b.getFullYear())); return salida('Te pagan por vacaciones', c * v.sueldo / 30, [['Días hábiles', pos(v.saldo), 'num', 'días'], ['Días corridos que se pagan', c, 'num', 'días'], ['Valor de cada día', v.sueldo / 30]], `Tus ${n(pos(v.saldo), 2)} días hábiles equivalen a <strong>${n(c, 2)} días corridos</strong> contados desde el ${fecha(mas(b, 1))}.`); },
    claves: [/vacaciones (proporcionales|pendientes)/, /feriado proporcional/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'sueldo-minimo', prioridad: 2, titulo: 'Sueldo mínimo', corto: 'Bruto, líquido y por hora', desc: 'El ingreso mínimo vigente y cuánto queda en mano.', fuentes: [F.imm],
    ayuda: [NOTA_IMM, 'Aquí mostramos solo el valor oficial. Cuando salga el decreto de enero actualizamos la página; mientras tanto puedes probar con el porcentaje que quieras.'],
    campos: [op('edad', 'Tu edad', 'normal', [['normal', 'Entre 18 y 65 años'], ['otro', 'Menos de 18 o más de 65']]), num('jornada', 'Horas por semana', H, 'horas'), siNo('grat', '¿Suma gratificación aparte?', 'si'), pct('reajuste', 'Probar un reajuste', 0, 'Déjalo en 0 para el valor vigente.')],
    calcular(v) { const m = (v.edad === 'normal' ? D.imm : D.immMayores) * (1 + pos(v.reajuste) / 100), h = pos(v.jornada), pr = h <= 30 ? h / H : 1, b = m * pr, g = v.grat === 'si' ? Math.min(b * 0.25, 4.75 * m / 12) : 0, r = liquido(b + g, { afp: 'uno' });
      return salida('Sueldo base mínimo', b, [['Por hora', b * factorHora(h || H)], g && ['Gratificación', g], ['Líquido aproximado', r.neto], ['Descuentos', b + g - r.neto]], [h && h <= 30 ? `Con jornada parcial el mínimo es proporcional: ${n(h)} de ${H} horas.` : 'Con más de 30 horas semanales corresponde el mínimo completo.', 'Colación, movilización y horas extra no cuentan para completar el mínimo.']); },
    claves: [/(sueldo|ingreso|salario) m[ií]nimo/] });

  T({ id: 'jornada-parcial', prioridad: 6, titulo: 'Sueldo part time', corto: 'Proporcional a tus horas', desc: 'Cuánto corresponde por una jornada parcial de hasta 30 horas.', fuentes: [F.imm, F.codigo],
    ayuda: ['La jornada parcial no puede pasar de 30 horas semanales. El sueldo mínimo y el tope de la gratificación se reducen en proporción.', NOTA_IMM],
    campos: [din('completo', 'Sueldo por jornada completa', 700000), num('horas', 'Horas por semana', 20, 'horas', 'Hasta 30.')],
    calcular(v) { const h = pos(v.horas); if (!h || h > 30) return error('La jornada parcial va de 1 a 30 horas por semana.'); const b = Math.max(v.completo, D.imm) * h / H, g = Math.min(b * 0.25, topeGrat * h / H), r = liquido(b + g, { afp: 'uno' }); return salida('Sueldo base part time', b, [['Mínimo legal para esas horas', D.imm * h / H], ['Gratificación', g], ['Líquido aproximado', r.neto], ['Tu hora', b * factorHora(h)]], `Trabajas ${n(h)} de ${H} horas, el ${n(h / H * 100, 0)}% de la jornada completa. Las vacaciones son las mismas: 15 días hábiles.`); },
    claves: [/part ?time/, /jornada parcial/, /media jornada/], desdeTexto: h => m0(h) && { completo: m0(h) } });

  T({ id: 'asignacion-familiar', prioridad: 4, titulo: 'Asignación familiar', corto: 'Por carga y por tramo', desc: 'Cuánto recibes por tus cargas según tu ingreso.', fuentes: [F.imm, F.prev],
    ayuda: ['El tramo se fija con tu ingreso promedio del primer semestre del año anterior a julio. Las cargas con discapacidad se pagan al doble.', 'Montos vigentes desde el 1 de mayo de 2026.'],
    campos: [din('sueldo', 'Tu ingreso mensual', 600000), num('cargas', 'Cargas familiares', 2, 'cargas'), num('dob', 'De esas, con discapacidad', 0, 'cargas')],
    calcular(v) { const t = D.asignacion.find(x => v.sueldo <= x[0]), c = entero(v.cargas), d = Math.min(c, entero(v.dob)), m = t[1] * (c + d); return salida('Asignación al mes', m, [['Tu tramo', t[2]], ['Por cada carga', t[1]], ['En el año', m * 12]], t[1] ? `Con ${$f(v.sueldo)} estás en el tramo ${t[2]}. No paga descuentos ni impuestos.` : 'Con este ingreso estás en el tramo D, que no recibe dinero, pero tus cargas igual tienen atención de salud y otros beneficios.'); },
    claves: [/asignaci[oó]n familiar/, /cargas? familiar/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'licencia-medica', prioridad: 3, titulo: 'Licencia médica', corto: 'Cuánto te pagan', desc: 'El subsidio por una licencia y los días que no se pagan.', fuentes: [F.codigo, F.previred],
    ayuda: ['Con licencias de 10 días o menos no se pagan los 3 primeros. Desde 11 días se pagan todos.', 'Necesitas 6 meses de afiliación y 3 de cotización en los últimos 6. Algunos empleadores completan el sueldo por contrato.', 'Se calcula con el promedio de los 3 meses anteriores, después de descuentos e impuestos. En enfermedades laborales y prenatal se pagan todos los días.'],
    campos: [din('neto', 'Promedio líquido de los últimos 3 meses', 800000, 'Imponible menos descuentos legales, sin colación ni movilización.'), num('dias', 'Días de licencia', 7, 'días')],
    calcular(v) { const d = entero(v.dias), p = d > 10 ? d : Math.max(0, d - 3), dia = Math.max(v.neto / 30, D.immNoRem * 0.5 / 30), s = dia * p; return salida('Subsidio de la licencia', s, [['Días que se pagan', p, 'num', 'días'], ['Valor de cada día', dia], ['Lo que dejas de recibir', Math.max(0, v.neto / 30 * d - s)]], d <= 10 ? `De ${d} días se pagan ${p}: los 3 primeros no se cubren.` : `Como la licencia supera los 10 días, se pagan los ${d}.`); },
    claves: [/licencia/, /subsidio por incapacidad/], desdeTexto: h => Object.assign({}, m0(h) ? { neto: m0(h) } : {}, h.dias ? { dias: h.dias } : {}) });

  T({ id: 'posnatal', prioridad: 4, titulo: 'Pre y posnatal', corto: 'Fechas y pago', desc: 'Fechas del prenatal, el posnatal y el parental, y cuánto te pagan.', fuentes: [F.codigo, F.previred],
    ayuda: ['Son 6 semanas de prenatal, 12 de posnatal y 12 de posnatal parental a tiempo completo, o 18 a media jornada.', `El subsidio reemplaza tu líquido promedio, con tope sobre ${n(D.topeAFP)} UF imponibles. Desde la séptima semana la madre puede traspasar semanas del parental al padre.`],
    campos: [dt('parto', 'Fecha probable de parto', '2027-05-10'), din('neto', 'Promedio líquido mensual', 900000), op('modo', 'Posnatal parental', '12', [['12', 'Completo, 12 semanas'], ['18', 'Media jornada, 18 semanas']])],
    calcular(v) { const p = parse(v.parto); if (!p) return error('Elige la fecha de parto.'); const ini = mas(p, -42), fin = mas(p, 84), w = +v.modo, fp = mas(fin, w * 7), tope = liquido(topeAFP).neto, dia = Math.min(v.neto, tope) / 30, tot = dia * (42 + 84 + w * 7 * (w === 18 ? 0.5 : 1));
      return salida('Vuelves al trabajo el', fecha(fp), [['Empieza el prenatal', fecha(ini)], ['Termina el posnatal', fecha(mas(fin, -1))], ['Termina el parental', fecha(mas(fp, -1))], ['Subsidio aproximado al mes', dia * 30], ['Total de todo el período', tot], ['Fuero maternal hasta', fecha(new Date(fin.getFullYear() + 1, fin.getMonth(), fin.getDate() - 1))]], [v.neto > tope ? 'Tu líquido supera el tope del subsidio: algunos empleadores pagan la diferencia.' : 'El subsidio cubre tu líquido promedio completo.', w === 18 ? 'Mientras trabajas media jornada recibes la mitad del subsidio y la mitad de tu sueldo, por lo menos.' : '']); },
    claves: [/postnatal|posnatal|prenatal/, /embaraz/, /maternidad/] });

  T({ id: 'seguro-cesantia', prioridad: 3, titulo: 'Seguro de cesantía', corto: 'Cuánto cobras y por cuántos meses', desc: 'Los pagos del Fondo de Cesantía Solidario, mes a mes.', fuentes: [F.prev, { t: 'Topes y mínimos del Fondo Solidario 2026', url: 'https://www.redimin.cl/seguro-de-cesantia-2026-cobra-hasta-1-004-003-en-el-primer-pago-si-cumples-los-requisitos' }],
    ayuda: ['Para el Fondo Solidario necesitas 10 cotizaciones en los últimos 24 meses, con las 3 últimas seguidas y del mismo empleador, y haber agotado o tener poco saldo en tu cuenta individual.', 'Los mínimos y máximos rigen hasta el 28 de febrero de 2027. Primero se usa el dinero de tu propia cuenta.'],
    campos: [din('prom', 'Sueldo imponible promedio', 800000, 'De los últimos 10 meses, o 5 si era a plazo fijo.'), contrato],
    calcular(v) { const T1 = D.cesantia[v.contrato === 'plazo' ? 'plazo' : 'indef'], p = T1.map(([t, a, b]) => Math.min(b, Math.max(a, v.prom * t / 100))), s = p.reduce((a, b) => a + b, 0); return salida('Total en 5 meses', s, p.map((x, i) => [`Mes ${i + 1} (${T1[i][0]}%)`, x]), `El primer mes recibes <strong>${$f(p[0])}</strong> y el monto va bajando. ${v.contrato === 'plazo' ? 'Con contrato a plazo fijo los porcentajes son menores.' : 'Si rechazas una oferta de trabajo adecuada de la bolsa laboral, puedes perder el pago.'}`); },
    claves: [/cesant[ií]a/, /desemple/, /sin trabajo/], desdeTexto: h => m0(h) && { prom: m0(h) } });

  T({ id: 'descuento-ausencia', prioridad: 6, titulo: 'Descuento por faltar o llegar tarde', corto: 'Días y minutos', desc: 'Cuánto te pueden descontar por días no trabajados y atrasos.', fuentes: [F.codigo],
    ayuda: ['El empleador solo puede descontar el tiempo no trabajado. Según la Dirección del Trabajo, el atraso se mira al cerrar la semana: si lo compensaste con tiempo extra de esa misma semana, no hay descuento. Una multa aparte necesita estar en el reglamento interno y no puede pasar del 25% de la remuneración diaria.'],
    campos: [din('sueldo', 'Sueldo mensual', 700000), num('dias', 'Días que faltaste', 1, 'días'), num('min', 'Minutos de atraso en el mes', 40, 'minutos'), num('jornada', 'Horas por semana', H, 'horas')],
    calcular(v) { const d = v.sueldo / 30 * pos(v.dias), a = v.sueldo * factorHora(v.jornada || H) * pos(v.min) / 60; return salida('Descuento máximo', d + a, [['Por los días', d], ['Por los atrasos', a], ['Sueldo después del descuento', v.sueldo - d - a]], 'Solo se descuenta el tiempo que faltó para completar tu jornada de la semana.'); },
    claves: [/atraso/, /falt[eé]/, /ausencia/, /inasistencia/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'domingos-comercio', prioridad: 7, titulo: 'Domingos en el comercio', corto: 'Recargo del 30%', desc: 'Cuánto suma trabajar los domingos en comercio y servicios.', fuentes: [F.codigo],
    ayuda: ['Las horas ordinarias trabajadas en domingo por quienes atienden público en el comercio llevan un recargo mínimo de 30% (artículo 38 del Código del Trabajo).', 'El recargo no reemplaza el descanso compensatorio.'],
    campos: [din('sueldo', 'Sueldo base', 600000), num('dom', 'Domingos trabajados en el mes', 2, 'domingos'), num('horas', 'Horas por domingo', 8, 'horas'), num('jornada', 'Horas por semana', H, 'horas')],
    calcular(v) { const h = v.sueldo * factorHora(v.jornada || H), r = h * 0.3 * pos(v.dom) * pos(v.horas); return salida('Recargo del mes', r, [['Tu hora normal', h], ['Recargo por hora de domingo', h * 0.3], ['Horas de domingo', pos(v.dom) * pos(v.horas), 'num', 'horas']], `Es dinero que se suma a tu sueldo: ${$f(r)} por ${n(pos(v.dom))} domingos.`); },
    claves: [/domingo/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'semana-corrida', prioridad: 7, titulo: 'Semana corrida', corto: 'Si ganas comisiones', desc: 'El pago de domingos y feriados para quienes tienen sueldo variable.', fuentes: [F.codigo],
    ayuda: ['Se promedia lo variable ganado por día trabajado y se paga ese promedio por cada domingo y feriado del período (artículo 45). El sueldo fijo no entra en la cuenta porque ya incluye el descanso.'],
    campos: [din('var', 'Comisiones o tratos del mes', 400000), num('dias', 'Días que debías trabajar', 21, 'días'), num('fest', 'Domingos y feriados del mes', 5, 'días')],
    calcular(v) { if (!(v.dias > 0)) return error('Escribe los días trabajados.'); const p = v.var / v.dias; return salida('Semana corrida', p * pos(v.fest), [['Promedio variable por día', p], ['Total variable con semana corrida', v.var + p * pos(v.fest)]], `Por cada domingo o feriado te corresponden ${$f(p)}. La cuenta legal es semana a semana; esta es la versión mensual, muy cercana.`); },
    claves: [/semana corrida/, /comisiones/], desdeTexto: h => m0(h) && { var: m0(h) } });

  T({ id: 'dias-trabajados', prioridad: 6, titulo: 'Sueldo por días trabajados', corto: 'Mes incompleto', desc: 'Cuánto corresponde si entraste o saliste a mitad de mes.', fuentes: [F.codigo],
    ayuda: ['El sueldo mensual se divide siempre por 30, sin importar si el mes tiene 28 o 31 días.'],
    campos: [din('sueldo', 'Sueldo base', 800000), num('dias', 'Días corridos trabajados', 12, 'días'), gratCampo, campoAFP()],
    calcular(v) { const d = Math.min(30, pos(v.dias)), b = v.sueldo / 30 * d, g = v.grat === 'si' ? Math.min(b * 0.25, topeGrat / 30 * d) : 0, r = liquido(b + g, { afp: v.afp }); return salida('Líquido del período', r.neto, [['Sueldo proporcional', b], g && ['Gratificación', g], ['Descuentos', b + g - r.neto]], `Se cuentan ${n(d)} días de 30, incluidos los fines de semana entre la fecha de ingreso y la de término.`); },
    claves: [/d[ií]as trabajados/, /mes incompleto/], desdeTexto: h => m0(h) && Object.assign({ sueldo: m0(h) }, h.dias ? { dias: h.dias } : {}) });

  T({ id: 'costo-empleador', prioridad: 3, titulo: 'Costo de un trabajador', corto: 'Lo que paga la empresa', desc: 'El costo total de contratar: sueldo, aportes y seguros.', fuentes: [F.reforma, F.previred],
    ayuda: [`El aporte de la reforma de pensiones es de ${n(D.empleador)}% desde agosto de 2026, con el seguro de invalidez incluido. Sube a 4,25% en agosto de 2027 y llega a 8,5% en 2033.`, 'La mutual parte en 0,93% y aumenta según el riesgo y los accidentes de la empresa.'],
    campos: [din('sueldo', 'Sueldo base', 800000), gratCampo, din('noimp', 'Colación y movilización', 60000), contrato, pct('mutual', 'Seguro de accidentes (mutual)', 0.93)],
    calcular(v) { const g = grat(v.sueldo, v.grat), imp = v.sueldo + g, c = costoEmpleador(imp, v.contrato === 'plazo'), mu = Math.min(imp, topeAFP) * pos(v.mutual) / 100, t = imp + pos(v.noimp) + c.reforma + c.afc + mu, vac = imp * 1.25 / 21; const ne = liquido(imp, { plazo: v.contrato === 'plazo' }).neto + pos(v.noimp);
      return salida('Costo total al mes', t, [['Sueldo y gratificación', imp], v.noimp > 0 && ['Colación y movilización', v.noimp], [`Aporte previsional (${n(D.empleador)}%)`, c.reforma], ['Seguro de cesantía', c.afc], ['Mutual', mu], ['Provisión de vacaciones (referencia)', vac], ['Lo que recibe el trabajador, aprox.', ne]], `Por cada $100 líquidos que recibe el trabajador, gastas unos $${n(t / ne * 100, 0)}. No incluye indemnizaciones ni reemplazos.`, { barra: [['Líquido', ne, COR.a], ['Descuentos del trabajador', imp + pos(v.noimp) - ne, COR.c], ['Aportes de la empresa', c.reforma + c.afc + mu, COR.b]] }); },
    claves: [/costo.*(trabajador|empleado|empresa)/, /contratar/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'honorarios-o-contrato', prioridad: 5, titulo: '¿Honorarios o contrato?', corto: 'Compara las dos ofertas', desc: 'Compara una boleta de honorarios con un sueldo con contrato.', fuentes: [F.honor, F.previred],
    ayuda: ['A honorarios te retienen 16% en 2027, que se usa para pagar cotizaciones e impuestos en abril. No hay vacaciones pagadas, indemnización ni seguro de cesantía.', 'Si hay horario fijo y un jefe directo, puede ser una relación laboral aunque te pidan boleta.'],
    campos: [din('honor', 'Oferta a honorarios, bruto al mes', 1300000), din('sueldo', 'Oferta con contrato, imponible', 1100000), din('noimp', 'Colación y movilización del contrato', 50000), campoAFP()],
    calcular(v) { const ho = v.honor * (1 - D.retencion[2027] / 100), r = liquido(v.sueldo, { afp: v.afp }).neto + pos(v.noimp), vac = v.sueldo * 0.75 / 12, ind = v.sueldo / 12, eq = r + vac;
      return salida(ho > eq ? 'Honorarios deja más al mes' : 'Conviene el contrato', Math.abs(ho - eq), [['Honorarios menos retención', ho], ['Líquido con contrato', r], ['Valor mensual de tus vacaciones', vac], ['Años de servicio que acumulas al mes', ind]], ho > eq ? `La diferencia es de ${$f(ho - eq)}, pero sin indemnización ni seguro de cesantía. Si sumas eso, ${ho > eq + ind ? 'honorarios sigue arriba' : 'el contrato queda mejor'}.` : `Contando las vacaciones pagadas, el contrato rinde ${$f(eq - ho)} más al mes, y además acumulas años de servicio.`); },
    claves: [/honorarios o contrato/, /boleta o contrato/] });

  T({ id: 'aumento-sueldo', prioridad: 6, titulo: 'Aumento de sueldo en líquido', corto: 'Cuánto te llega de verdad', desc: 'Cuánto sube tu líquido con un aumento y si le gana a la inflación.', fuentes: [F.previred, F.ipc],
    ayuda: [`La inflación de los 12 meses hasta noviembre de 2026 fue de ${n(D.ipc12, 1)}%. Con un aumento menor pierdes poder de compra.`],
    campos: [din('sueldo', 'Total imponible actual', 1000000), pct('aum', 'Aumento', 7), pct('inf', 'Inflación del período', D.ipc12), campoAFP()],
    calcular(v) { const a = liquido(v.sueldo, { afp: v.afp }).neto, s = v.sueldo * (1 + v.aum / 100), b = liquido(s, { afp: v.afp }).neto, real = (b / a) / (1 + v.inf / 100) - 1; return salida('Tu líquido sube', b - a, [['Líquido actual', a], ['Líquido nuevo', b], ['Imponible nuevo', s], ['Cambio en tu poder de compra', real * 100, 'pct']], real >= 0 ? `Le ganas a la inflación por ${n(real * 100, 1)}%.` : `Aunque recibes más pesos, compras ${n(-real * 100, 1)}% menos. Para empatar necesitas un aumento cercano a ${n(v.inf, 1)}%.`); },
    claves: [/aumento/, /reajuste de sueldo/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'trabajadora-casa-particular', prioridad: 4, titulo: 'Trabajadora de casa particular', corto: 'Sueldo y cotizaciones', desc: 'Cuánto paga el empleador y cuánto recibe quien trabaja en tu casa.', fuentes: [F.reforma, F.imm],
    ayuda: ['El empleador paga 3% de seguro de cesantía y 1,11% de indemnización a todo evento, además del aporte previsional y la mutual.', 'Esta cuenta no suma gratificación. El sueldo mínimo es el mismo que para el resto y no se pueden pagar menos cotizaciones por acuerdo.'],
    campos: [din('sueldo', 'Sueldo bruto acordado', 650000), campoAFP('uno'), op('jornada', 'Horario', 'completo', [['completo', 'Jornada completa'], ['parcial', 'Hasta 30 horas por semana']])],
    calcular(v) { const b = Math.min(v.sueldo, topeAFP), r = liquido(v.sueldo, { afp: v.afp, plazo: true }), ap = b * D.empleador / 100, mu = b * D.mutual / 100, ces = Math.min(v.sueldo, topeAFC) * 0.03, ind = b * 0.0111, t = v.sueldo + ap + mu + ces + ind;
      if (v.jornada === 'completo' && v.sueldo < D.imm) return error(`El sueldo bruto no puede ser menor que ${$f(D.imm)} en jornada completa.`);
      return salida('Costo total para el empleador', t, [['Líquido que recibe', r.neto], ['AFP y salud, descontados del sueldo', r.afp + r.salud], r.imp && ['Impuesto único', r.imp], ['Aporte previsional', ap], ['Mutual', mu], ['Seguro de cesantía (3%)', ces], ['Indemnización a todo evento (1,11%)', ind]], `Le transfieres ${$f(r.neto)} y pagas ${$f(t - r.neto)} en Previred.`); },
    claves: [/casa particular/, /nana/, /asesora del hogar/, /empleada/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'subsidio-empleo', prioridad: 5, titulo: 'Subsidio Unificado al Empleo', corto: 'Para jóvenes, mujeres y más de 55', desc: 'Cuánto recibe el trabajador y la empresa con el nuevo subsidio.', fuentes: [F.sue],
    ayuda: ['Reemplaza al Subsidio al Empleo Joven, al Bono al Trabajo de la Mujer y a otros. Está dirigido a jóvenes de 18 a 24, mujeres de 25 a 54, personas de 55 o más y personas con discapacidad, con requisitos de Registro Social de Hogares.', 'La ley usa un ingreso de referencia de $529.000 hasta el reajuste de enero de 2027. El cálculo es una estimación: SENCE define el pago final.', 'Dura hasta 12 meses, y 15 en contratos de personas con discapacidad o en micro y pequeñas empresas.'],
    campos: [din('sueldo', 'Remuneración bruta mensual', 600000), op('grupo', 'Grupo', 'joven', [['joven', 'Joven de 18 a 24'], ['mujer', 'Mujer de 25 a 54'], ['mayor', '55 años o más'], ['disc', 'Persona con discapacidad']])],
    calcular(v) { const I = 529000, w = v.sueldo, a = 1.25 * I, lim = 2.25 * I; if (!(w > 0)) return error('Escribe la remuneración bruta.'); const e = w > lim ? 0 : w <= a ? 0.2 * w : Math.max(0, 0.2 * 1.25 * I - 0.25 * (w - a)), t = w > lim ? 0 : Math.max(0.025 * I, w <= a ? 0.1 * Math.min(w, I) : 0.1 * I - 0.1 * (w - a));
      const m = v.grupo === 'disc' ? 15 : 12; return salida('Para el trabajador, al mes', t, [['Para la empresa, al mes', e], ['Meses de pago', m, 'num', 'meses'], ['Total para el trabajador', t * m]], w > lim ? `Con más de ${$f(lim)} al mes no corresponde el subsidio.` : `La empresa recupera cerca del ${n(e / w * 100, 0)}% del sueldo. Confirma los requisitos en SENCE antes de contar con el dinero.`); },
    claves: [/subsidio.*empleo/, /empleo joven/, /bono.*mujer/], desdeTexto: h => m0(h) && { sueldo: m0(h) } });

  T({ id: 'aguinaldo', prioridad: 6, titulo: 'Aguinaldo líquido', corto: 'Cuánto queda en mano', desc: 'Cuánto te queda de un aguinaldo o bono después de los descuentos.', fuentes: [F.previred, F.codigo],
    ayuda: ['En el sector privado el aguinaldo no es obligatorio, salvo que esté en el contrato, en un convenio o se haya pagado siempre. Es imponible y tributable.'],
    campos: [din('bono', 'Aguinaldo o bono bruto', 150000), din('sueldo', 'Tu imponible del mes sin el bono', 1000000), campoAFP()],
    calcular(v) { const o = { afp: v.afp }, a = liquido(v.sueldo, o), b = liquido(v.sueldo + v.bono, o), x = b.neto - a.neto; if (!(v.bono > 0)) return error('Escribe el monto del bono.'); return salida('Te quedan en mano', x, [['Más AFP, salud y cesantía', b.afp + b.salud + b.afc - a.afp - a.salud - a.afc], ['Más impuesto único', b.imp - a.imp]], `De cada $100 del bono recibes $${n(x / v.bono * 100, 0)}.`); },
    claves: [/aguinaldo/], desdeTexto: h => m0(h) && { bono: m0(h) } });

  /* Para que otras calculadoras usen la misma cuenta */
  Object.assign(window.Calc.paises.cl.util, { factorHora, contrato, campoPlan });
})();
