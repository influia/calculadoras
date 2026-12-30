/* Perú: trabajo y planilla */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, escala, quintaAnual, quintaMes, pension, neto, entero, pos, parse, mas, dias, fecha, mesesDias, error, salida, R, din, pct, dt, num, op, siNo, sis, COR, primero, notaUIT, notaRMV } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const sal = (v = 2500, nota = 'Antes de descuentos.') => din('sal', 'Sueldo mensual bruto', v, nota);
  const AF = D.rmv * 0.1, conAF = v => v.sal + (v.af === 'si' ? AF : 0);
  const af = () => siNo('af', '¿Cobras asignación familiar?', 'no');
  const REG = [['g', 'Régimen general'], ['p', 'Pequeña empresa'], ['m', 'Microempresa']];
  const reg = () => op('reg', 'Régimen de tu empresa', 'g', REG, 'Pequeña y micro, solo si está en el REMYPE.');
  const bonif = s => s === 'eps' ? D.eps : D.essalud;
  const seguro = () => op('seg', 'Seguro de salud', 'es', [['es', 'EsSalud'], ['eps', 'EPS']]);
  const F_LOC = { t: 'Horas extra, vacaciones y descansos (Ministerio de Trabajo)', url: 'https://www.gob.pe/mtpe' };

  T({
    id: 'sueldo-neto', prioridad: 9, titulo: 'Calculadora de sueldo neto', corto: 'Lo que te queda después de AFP u ONP y quinta.',
    desc: 'Escribe tu sueldo bruto y mira cuánto te descuentan de AFP u ONP y de renta de quinta categoría, y cuánto recibes al mes.',
    fuentes: [F.quinta, F.afp, F.uit], ayuda: `En la ONP el descuento es de ${D.onp}%. En la AFP es de ${D.afp.aporte}% de aporte, ${D.afp.prima}% de seguro (hasta un sueldo de ${$f(D.afp.tope)}) y la comisión de tu AFP. La quinta categoría se cobra solo si ganas más de 7 UIT al año, contando las dos gratificaciones: repartimos el impuesto anual entre 12. Tu empresa usa un cálculo que se ajusta mes a mes, así que puede variar. ${notaUIT}`,
    campos: [sal(3000), af(), sis(), op('g', 'Gratificaciones al año', '14', [['14', 'Completas'], ['13', 'La mitad'], ['12', 'No recibo']]), din('o', 'Otros descuentos', 0, 'Préstamos, seguro de salud adicional, faltas…')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo bruto.');
      const b = conAF(v), r = neto(b, v.sis, +v.g), q = r.neto - pos(v.o);
      return salida('Recibes al mes', q, [['Sueldo bruto', v.sal], v.af === 'si' && ['Asignación familiar', AF], [v.sis === 'onp' ? 'ONP' : 'Aporte a tu fondo', -r.pension.aporte], r.pension.prima && ['Seguro de la AFP', -r.pension.prima], r.pension.comision && ['Comisión de la AFP', -r.pension.comision], ['Quinta categoría', 0 - r.quinta], pos(v.o) && ['Otros descuentos', -v.o]],
        [`De ${$f(b)} te quedan <strong>${$f(q)}</strong>, el ${n(q / b * 100, 1)}%.`, r.quinta ? '' : 'No pagas quinta categoría: tus ingresos del año no pasan de 7 UIT.', v.sis === 'mixta' ? 'Con comisión mixta la AFP no cobra sobre tu sueldo: descuenta cada año un porcentaje de tu fondo.' : ''],
        { barra: [['Recibes', q, COR.a], ['Pensión', r.pension.total, COR.c], ['Quinta', r.quinta, COR.b]] });
    },
    claves: [/sueldo (neto|liquido)|cuanto me (queda|toca|descuentan)|si gano|gano \d/], desdeTexto: h => ({ sal: primero(h), sis: /onp/.test(h.texto) ? 'onp' : undefined })
  });

  T({
    id: 'sueldo-bruto', prioridad: 10, titulo: 'De sueldo neto a bruto', corto: 'Qué sueldo pedir para recibir lo que quieres.',
    desc: 'Di cuánto quieres recibir al mes y calculamos el sueldo bruto que tienes que negociar.',
    fuentes: [F.quinta, F.afp], ayuda: `Busca el sueldo bruto que, después de pensión y quinta categoría, deja el neto que pediste. Supone dos gratificaciones completas al año. ${notaUIT}`,
    campos: [din('net', 'Sueldo neto que quieres', 3000), sis()],
    calcular(v) {
      if (!(v.net > 0)) return error('Escribe cuánto quieres recibir.');
      let a = v.net, b = v.net * 2.5; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (neto(m, v.sis).neto < v.net) a = m; else b = m; }
      const r = neto(b, v.sis); return salida('Sueldo bruto a negociar', b, [['Pensión', -r.pension.total], ['Quinta categoría', 0 - r.quinta], ['Recibes', r.neto], ['Bruto al año, con gratificaciones', b * 14]], `Para recibir ${$f(v.net)} pide <strong>${$f(b)}</strong> brutos.`);
    },
    claves: [/neto a bruto|sueldo bruto|quiero (recibir|ganar)/], desdeTexto: h => ({ net: primero(h) })
  });

  T({
    id: 'renta-quinta-categoria', prioridad: 9, titulo: 'Renta de quinta categoría paso a paso', corto: 'Las 7 UIT libres y cada tramo del impuesto.',
    desc: 'Calcula tu impuesto de quinta categoría del año: qué parte está libre, en qué tramos caes y cuánto te retienen por mes.',
    fuentes: [F.quinta, F.uit], ayuda: `Al ingreso del año se le restan 7 UIT (${$f(7 * D.uit)}). Lo que queda paga 8% hasta 5 UIT, 14% hasta 20, 17% hasta 35, 20% hasta 45 y 30% desde ahí. La bonificación extraordinaria de 9% también paga quinta. ${notaUIT}`,
    campos: [sal(4500), num('k', 'Sueldos al año', 14, 'sueldos', '12 meses y 2 gratificaciones.'), din('x', 'Otros ingresos del año en planilla', 0, 'Utilidades, bonos, horas extra.')],
    calcular(v) {
      const g = pos(v.sal) * pos(v.k) + pos(v.x); if (!g) return error('Escribe tu sueldo.');
      const net = Math.max(0, g - 7 * D.uit), e = escala(net);
      return salida('Impuesto del año', e.imp, [['Ingresos del año', g], ['Parte libre (7 UIT)', Math.min(g, 7 * D.uit)], ...e.tramos.map(t => [`${t[1]}% sobre ${$f(t[2])}`, t[3]]), ['Retención promedio por mes', e.imp / 12], ['Tasa real', e.imp / g * 100, 'pct']],
        net ? [`Pagas <strong>${$f(e.imp)}</strong> al año, cerca de ${$f(e.imp / 12)} por mes.`, `El ${e.tasa}% se cobra solo sobre la última parte de tus ingresos.`] : `No pagas quinta: te faltan ${$f(7 * D.uit - g)} para llegar a 7 UIT.`);
    },
    claves: [/quinta/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'sueldo-minimo', prioridad: 9, titulo: 'Sueldo mínimo en Perú', corto: `${$f(D.rmv)}, y lo que queda en la mano.`,
    desc: 'Mira el sueldo mínimo vigente en Perú, cuánto queda después de AFP u ONP y cuánto corresponde si trabajas menos horas.',
    fuentes: [F.rmv, F.rmvCambios], ayuda: `${notaRMV} Rige para jornadas de 8 horas o 48 semanales. Con menos de cuatro horas por día, el pago es proporcional. De 10 p. m. a 6 a. m. el piso sube 35%.`,
    campos: [num('h', 'Horas por semana', 48, 'horas'), sis('onp'), siNo('n', '¿Trabajas de noche?')],
    calcular(v) {
      if (!(v.h > 0)) return error('Escribe las horas por semana.'); const b = D.rmv * (v.h >= 24 ? 1 : v.h / 48) * (v.n === 'si' ? 1.35 : 1), p = pension(b, v.sis);
      return salida('Mínimo que te corresponde', b, [['Descuento de pensión', -p.total], ['Recibes', b - p.total], ['Por día', b / 30], ['Cuando suba en 2027', b / D.rmv * D.rmvProx]], [`Te corresponden por lo menos <strong>${$f(b)}</strong> al mes.`, v.h >= 24 && v.h < 48 ? 'Desde cuatro horas diarias en promedio, el mínimo se paga completo.' : '']);
    },
    claves: [/(sueldo|salario) minimo|\brmv\b/], desdeTexto: h => ({ h: h.horas || undefined })
  });

  T({
    id: 'asignacion-familiar', prioridad: 10, titulo: 'Asignación familiar', corto: `${$f(AF)} al mes si tienes hijos menores.`,
    desc: 'Revisa si te corresponde la asignación familiar, cuánto te deben pagar al mes y cuánto suma en gratificaciones y CTS.',
    fuentes: [F.rmvCambios, F.cts], ayuda: `Es el 10% de la remuneración mínima: ${$f(AF)}. Es un solo monto, sin importar cuántos hijos tengas. Corresponde con hijos menores de 18 años, y hasta los 24 si siguen estudios superiores. ${notaRMV}`,
    campos: [siNo('m', '¿Tienes hijos menores de 18?', 'si'), siNo('e', '¿O hijos de hasta 24 en estudios superiores?'), num('d', 'Meses que no te la pagaron', 0, 'meses'), reg()],
    calcular(v) {
      if (v.m !== 'si' && v.e !== 'si') return salida('Asignación familiar', 0, [], 'Sin hijos menores de 18 ni estudiantes de hasta 24 años no corresponde.');
      if (v.reg !== 'g') return salida('Asignación familiar', 0, [], 'La ley de la micro y pequeña empresa no la incluye entre los beneficios obligatorios. Revisa tu contrato: tu empleador puede darla.');
      return salida('Asignación familiar al mes', AF, [['En las gratificaciones del año', AF * 2 * 1.09], ['En la CTS del año', AF * 14 / 12], ['Total del año', AF * 12 + AF * 2.18 + AF * 14 / 12], entero(v.d) && ['Te deben, sin intereses', AF * entero(v.d)]], [`Te corresponden <strong>${$f(AF)}</strong> al mes, tengas uno o más hijos.`, 'Se pide por escrito al empleador con la partida o el DNI del hijo.']);
    },
    claves: [/asignacion familiar/], desdeTexto: () => ({})
  });

  T({
    id: 'gratificacion', prioridad: 9, titulo: 'Calculadora de gratificación', corto: 'Julio y diciembre, con la bonificación de 9%.',
    desc: 'Calcula tu gratificación de Fiestas Patrias o Navidad, completa o proporcional, con la bonificación extraordinaria.',
    fuentes: [{ t: 'Ley 27735 y Ley 30334: gratificaciones', url: 'https://www.gob.pe/mtpe' }, F.mype], ayuda: `Es un sueldo completo si trabajaste los seis meses del semestre, y un sexto por cada mes completo si trabajaste menos. Se suma la bonificación extraordinaria: ${D.essalud}% con EsSalud o ${D.eps}% con EPS. No tiene descuento de AFP ni ONP, pero sí cuenta para quinta categoría. En la pequeña empresa es la mitad, y la microempresa no está obligada.`,
    campos: [sal(), af(), num('m', 'Meses completos trabajados en el semestre', 6, 'meses', 'Enero a junio o julio a diciembre.'), din('x', 'Promedio de horas extra o comisiones', 0, 'Solo si las cobraste al menos 3 meses del semestre.'), seguro(), reg()],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); if (v.reg === 'm') return salida('Gratificación', 0, [], 'Una microempresa inscrita en el REMYPE no está obligada a pagar gratificaciones.');
      const rc = conAF(v) + pos(v.x), g = rc * Math.min(6, entero(v.m)) / 6 * (v.reg === 'p' ? 0.5 : 1), b = g * bonif(v.seg) / 100;
      return salida('Recibes de gratificación', g + b, [['Remuneración computable', rc], ['Gratificación', g], [`Bonificación extraordinaria (${n(bonif(v.seg))}%)`, b]], [`Te corresponden <strong>${$f(g + b)}</strong>.`, 'Se paga en la primera quincena de julio y de diciembre. Si ganas más de 7 UIT al año, puede venir con descuento de quinta.'], { barra: [['Gratificación', g, COR.a], ['Bonificación', b, COR.c]] });
    },
    claves: [/gratificacion|\bgrati\b/], desdeTexto: h => ({ sal: primero(h), m: h.meses || undefined, reg: /pequena/.test(h.texto) ? 'p' : /micro/.test(h.texto) ? 'm' : undefined })
  });

  T({
    id: 'cts', prioridad: 9, titulo: 'Calculadora de CTS', corto: 'Lo que te depositan en mayo y noviembre.',
    desc: 'Calcula tu depósito de CTS de mayo o noviembre con tu sueldo, la asignación familiar y el sexto de la gratificación.',
    fuentes: [F.cts, F.mype], ayuda: 'A tu sueldo se le suma la asignación familiar y un sexto de la última gratificación. El resultado se divide entre 12 por cada mes completo y entre 360 por cada día. El semestre va de noviembre a abril y de mayo a octubre. La pequeña empresa deposita la mitad y la microempresa no está obligada.',
    campos: [sal(), af(), din('g', 'Última gratificación, sin la bonificación', 2500), num('m', 'Meses completos del semestre', 6, 'meses'), num('d', 'Días sueltos', 0, 'días'), reg()],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); if (v.reg === 'm') return salida('CTS', 0, [], 'Una microempresa inscrita en el REMYPE no está obligada a depositar CTS.');
      const rc = conAF(v) + pos(v.g) / 6, m = Math.min(6, entero(v.m)), d = m === 6 ? 0 : Math.min(29, entero(v.d)), t = (rc / 12 * m + rc / 360 * d) * (v.reg === 'p' ? 0.5 : 1);
      return salida('Depósito de CTS', t, [['Sueldo y asignación familiar', conAF(v)], ['Un sexto de la gratificación', pos(v.g) / 6], ['Remuneración computable', rc]], [`Te deben depositar <strong>${$f(t)}</strong>.`, 'El plazo vence el 15 de mayo y el 15 de noviembre. La CTS no tiene descuentos.']);
    },
    claves: [/\bcts\b/], desdeTexto: h => ({ sal: primero(h), g: primero(h), m: h.meses || undefined })
  });

  T({
    id: 'retiro-cts', prioridad: 11, titulo: 'Cuánto puedes retirar de tu CTS', corto: 'El retiro de 100% termina el 31 de diciembre de 2026.',
    desc: 'Calcula cuánto de tu CTS puedes retirar sin dejar el trabajo: el 100% hasta el 31 de diciembre de 2026 y el excedente de cuatro sueldos desde 2027.',
    fuentes: [{ t: 'Ley 32322 y qué pasa desde 2027', url: 'https://hazlo.pe/tramites/retiro-de-cts/' }], ayuda: 'La Ley 32322 permite retirar todo hasta el 31 de diciembre de 2026. Desde 2027 vuelve la regla permanente: puedes disponer de lo que pase de cuatro sueldos brutos. La ley de CTS también admite retiros parciales de hasta 50%, pero ninguna norma aclara cómo se combinan las dos reglas: pregunta en tu banco. Al cesar en el trabajo retiras todo.',
    campos: [din('s', 'Saldo de tu CTS', 15000), sal(), op('c', '¿Cuándo?', '27', [['26', 'Hasta el 31/12/2026'], ['27', 'Desde 2027'], ['x', 'Dejé el trabajo']])],
    calcular(v) {
      if (!(v.s > 0 && v.sal > 0)) return error('Escribe tu saldo y tu sueldo.'); const x = v.c === '27' ? Math.max(0, v.s - 4 * v.sal) : v.s;
      return salida('Puedes retirar', x, [['Saldo que queda', v.s - x], v.c === '27' && ['Parte intangible (4 sueldos)', 4 * v.sal]], x ? `Puedes sacar <strong>${$f(x)}</strong>.` : `Tu saldo no pasa de cuatro sueldos (${$f(4 * v.sal)}), así que no hay excedente libre.`);
    },
    claves: [/(retir|sacar|disponer).*cts|cts.*(retir|sacar)/], desdeTexto: h => ({ s: primero(h), sal: h.montos[1] })
  });

  T({
    id: 'vacaciones', prioridad: 9, titulo: 'Calculadora de vacaciones', corto: 'Días que te tocan y vacaciones truncas.',
    desc: 'Calcula cuántos días de vacaciones ganaste y cuánto te corresponde por las vacaciones truncas si dejas el trabajo.',
    fuentes: [F.mype, F_LOC], ayuda: 'Por cada año completo tocan 30 días en el régimen general y 15 en la micro y pequeña empresa. Si cesas antes, te pagan la parte proporcional: un doceavo por mes y un trescientos sesentavo por día. Las vacaciones truncas sí tienen descuento de AFP u ONP.',
    campos: [sal(), af(), num('m', 'Meses completos desde tu último año cumplido', 7, 'meses'), num('d', 'Días sueltos', 10, 'días'), reg()],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const k = v.reg === 'g' ? 1 : 0.5, b = conAF(v), t = (b / 12 * Math.min(12, entero(v.m)) + b / 360 * Math.min(29, entero(v.d))) * k;
      return salida('Vacaciones truncas', t, [['Días ganados', (entero(v.m) * 2.5 + entero(v.d) / 12) * k, 'num'], ['Días por año completo', 30 * k, 'num'], ['Pago por un año completo', b * k]], `Si dejas el trabajo hoy, te corresponden <strong>${$f(t)}</strong> por vacaciones truncas, antes de descuentos.`);
    },
    claves: [/vacacion/], desdeTexto: h => ({ sal: primero(h), m: h.meses || undefined })
  });

  T({
    id: 'vacaciones-no-gozadas', prioridad: 10, titulo: 'Vacaciones no gozadas', corto: 'La “triple vacacional”.',
    desc: 'Calcula lo que te deben si no te dieron tus vacaciones dentro del año siguiente: el descanso, la indemnización y el trabajo hecho.',
    fuentes: [{ t: 'D. Leg. 713: descansos remunerados', url: 'https://www.gob.pe/mtpe' }], ayuda: 'Si pasa un año desde que ganaste el descanso y no lo tomaste, corresponden tres sueldos: el del trabajo realizado, que ya cobraste, el del descanso no gozado y una indemnización igual. La indemnización no alcanza a gerentes que deciden por sí mismos no tomar vacaciones.',
    campos: [sal(), af(), num('k', 'Periodos vencidos sin descanso', 1, 'periodos'), op('c', 'Ese mes trabajado', 's', [['s', 'Ya me lo pagaron'], ['n', 'No me lo pagaron']]), reg()],
    calcular(v) {
      const k = entero(v.k), b = conAF(v) * (v.reg === 'g' ? 1 : 0.5); if (!(v.sal > 0) || !k) return error('Completa sueldo y periodos.');
      return salida('Te deben', b * k * (v.c === 's' ? 2 : 3), [['Descanso no gozado', b * k], ['Indemnización', b * k], v.c === 'n' && ['Trabajo realizado', b * k]], [`Te corresponden <strong>${$f(b * k * (v.c === 's' ? 2 : 3))}</strong>, además del sueldo que ya cobraste.`.replace(v.c === 'n' ? ', además del sueldo que ya cobraste' : '~', ''), 'Es un monto antes de descuentos. La indemnización no paga AFP, ONP ni quinta.']);
    },
    claves: [/triple vacacional|vacaciones (no gozadas|vencidas)|no me dieron vacaciones/], desdeTexto: h => ({ sal: primero(h) })
  });

  const semestre = (fin, meses) => { const y = fin.getFullYear(), m = fin.getMonth(); for (const [mi, d] of meses) if (m >= mi) return new Date(y, mi, d); return new Date(y - 1, meses[0][0], 1); };
  const mayor = (a, b) => a > b ? a : b;
  T({
    id: 'liquidacion', prioridad: 10, titulo: 'Liquidación de beneficios sociales', corto: 'CTS, gratificación y vacaciones truncas al salir.',
    desc: 'Calcula tu liquidación al renunciar o terminar tu contrato: CTS trunca, gratificación trunca, vacaciones truncas y pendientes.',
    fuentes: [F.cts, F.mype], ayuda: 'CTS: desde el último 1 de mayo o 1 de noviembre hasta tu cese. Gratificación trunca: un sexto por cada mes completo del semestre, más la bonificación de 9% o 6.75%. Vacaciones truncas: desde tu último aniversario. Supone que los depósitos y pagos anteriores se hicieron. La empresa paga dentro de las 48 horas del cese. Los montos son antes de descuentos.',
    campos: [sal(), af(), dt('ini', 'Fecha de ingreso', '2023-03-01'), dt('fin', 'Último día de trabajo', '2027-01-15'), num('p', 'Días de vacaciones pendientes de años anteriores', 0, 'días'), num('ds', 'Días trabajados sin pagar', 15, 'días'), seguro(), reg()],
    calcular(v) {
      const a = parse(v.ini), b = parse(v.fin); if (!(v.sal > 0) || !a || !b || b <= a) return error('Revisa el sueldo y las fechas.');
      const rem = conAF(v), k = v.reg === 'g' ? 1 : 0.5, ks = v.reg === 'g' ? 1 : v.reg === 'p' ? 0.5 : 0, largo = mesesDias(a, b).m >= 1;
      const c = mesesDias(mayor(a, semestre(b, [[10, 1], [4, 1]])), b), gi = mayor(a, new Date(b.getFullYear(), b.getMonth() < 6 ? 0 : 6, 1)), gm = a > new Date(b.getFullYear(), b.getMonth() < 6 ? 0 : 6, 1) && a.getDate() > 1 ? mesesDias(new Date(a.getFullYear(), a.getMonth() + 1, 1), b).m : mesesDias(gi, b).m;
      const uno = b.getMonth() >= 6 ? new Date(b.getFullYear(), 0, 1) : new Date(b.getFullYear() - 1, 6, 1), hubo = Math.max(0, Math.min(6, 6 - (a > uno ? (a.getFullYear() - uno.getFullYear()) * 12 + a.getMonth() - uno.getMonth() + (a.getDate() > 1 ? 1 : 0) : 0)));
      const rc = rem + rem * hubo / 6 / 6, cts = largo ? (rc / 12 * c.m + rc / 360 * c.d) * ks : 0, g = largo ? rem * gm / 6 * ks : 0, bo = g * bonif(v.seg) / 100;
      let an = new Date(b.getFullYear(), a.getMonth(), a.getDate()); if (an > b) an = new Date(b.getFullYear() - 1, a.getMonth(), a.getDate()); const w = mesesDias(mayor(a, an), b);
      const vac = largo ? (rem / 12 * w.m + rem / 360 * w.d) * k : 0, pe = rem / 30 * pos(v.p), su = rem / 30 * pos(v.ds), t = cts + g + bo + vac + pe + su;
      return salida('Liquidación antes de descuentos', t, [su && ['Días trabajados sin pagar', su], [`CTS trunca (${c.m} meses y ${c.d} días)`, cts], [`Gratificación trunca (${gm} ${gm === 1 ? 'mes' : 'meses'})`, g], ['Bonificación extraordinaria', bo], [`Vacaciones truncas (${w.m} meses y ${w.d} días)`, vac], pe && ['Vacaciones pendientes', pe]],
        [`Te corresponden cerca de <strong>${$f(t)}</strong>.`, largo ? '' : 'Con menos de un mes de trabajo no se generan beneficios truncos.', 'Si te despidieron sin causa, además te toca una indemnización.'], { barra: [['CTS', cts, COR.a], ['Gratificación', g + bo, COR.c], ['Vacaciones', vac + pe, COR.d], ['Sueldo', su, COR.e]].filter(x => x[1]) });
    },
    claves: [/liquidacion|renunci|beneficios sociales|termina.*contrato/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'despido-arbitrario', prioridad: 10, titulo: 'Indemnización por despido arbitrario', corto: 'Un sueldo y medio por año, hasta 12 sueldos.',
    desc: 'Calcula la indemnización por despido arbitrario en Perú según tu régimen: general, pequeña empresa o microempresa.',
    fuentes: [F.despido, F.mype], ayuda: 'Régimen general: un sueldo y medio por año, con tope de 12 sueldos. Pequeña empresa: 20 remuneraciones diarias por año, hasta 120. Microempresa: 10 por año, hasta 90. Las fracciones de año cuentan en doceavos y treintavos. Corresponde después de superar el periodo de prueba, que suele ser de tres meses. No incluye tu liquidación.',
    campos: [sal(3500), af(), num('a', 'Años completos', 4, 'años'), num('m', 'Meses adicionales', 6, 'meses'), num('d', 'Días adicionales', 0, 'días'), reg()],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const y = entero(v.a) + entero(v.m) / 12 + entero(v.d) / 360, b = conAF(v); if (y < 0.25) return error('El despido arbitrario se indemniza cuando superas el periodo de prueba de tres meses.');
      const [k, tope] = { g: [1.5, 12], p: [20 / 30, 4], m: [10 / 30, 3] }[v.reg], x = Math.min(b * k * y, b * tope);
      return salida('Indemnización', x, [['Sueldo y asignación familiar', b], ['Tiempo de servicios', y, 'num', 'años'], ['Tope', b * tope]], [`Te corresponden <strong>${$f(x)}</strong>${x === b * tope ? ', el máximo que permite la ley' : ''}.`, 'Tienes 30 días para demandar. Suma aparte tu liquidación de beneficios sociales.']);
    },
    claves: [/despid|indemniz/], desdeTexto: h => ({ sal: primero(h), a: h.anios || undefined })
  });

  T({
    id: 'despido-contrato-plazo-fijo', prioridad: 11, titulo: 'Despido antes de que termine tu contrato', corto: 'Sueldo y medio por cada mes que faltaba.',
    desc: 'Calcula la indemnización si te despiden sin causa antes de que venza tu contrato a plazo fijo.',
    fuentes: [F.despido], ayuda: 'En un contrato a plazo fijo la indemnización es de un sueldo y medio por cada mes que faltaba para el vencimiento, con tope de 12 sueldos. Vale después del periodo de prueba. No corresponde si el contrato terminó en su fecha y no te lo renovaron.',
    campos: [sal(), af(), dt('fin', 'Fecha del despido', '2027-01-15'), dt('v', 'Fecha en que vencía el contrato', '2027-06-30')],
    calcular(v) {
      const a = parse(v.fin), b = parse(v.v); if (!(v.sal > 0) || !a || !b || b <= a) return error('Revisa el sueldo y las fechas.'); const r = mesesDias(mas(a, 1), b), y = r.m + r.d / 30, s = conAF(v), x = Math.min(12, 1.5 * y) * s;
      return salida('Indemnización', x, [['Tiempo que faltaba', y, 'num', 'meses'], ['Tope (12 sueldos)', s * 12]], `Faltaban ${r.m} meses y ${r.d} días: te corresponden <strong>${$f(x)}</strong>, además de tu liquidación.`);
    },
    claves: [/plazo fijo.*despid|despid.*(plazo|antes).*(fijo|contrato)/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'horas-extra', prioridad: 9, titulo: 'Calculadora de horas extra', corto: 'Las dos primeras al 25%, las demás al 35%.',
    desc: 'Calcula cuánto te deben pagar por tus horas extra en Perú, con el 25% de recargo de las dos primeras y el 35% de las siguientes.',
    fuentes: [{ t: 'D.S. 007-2002-TR: jornada y sobretiempo', url: 'https://www.gob.pe/mtpe' }], ayuda: 'El valor de tu hora es el sueldo dividido entre 30 y entre las horas de tu jornada diaria. Las dos primeras horas extra del día llevan 25% de recargo y las siguientes, 35%. Son pisos: tu contrato puede dar más. En feriado o descanso el recargo es de 100%.',
    campos: [sal(), af(), num('j', 'Horas de tu jornada diaria', 8, 'horas'), num('a', 'Horas al 25% en el mes', 10, 'horas', 'Las dos primeras de cada día.'), num('b', 'Horas al 35% en el mes', 4, 'horas', 'De la tercera en adelante.')],
    calcular(v) {
      if (!(v.sal > 0 && v.j > 0)) return error('Completa sueldo y jornada.'); const h = conAF(v) / 30 / v.j, x = h * 1.25 * pos(v.a), y = h * 1.35 * pos(v.b);
      return salida('Pago por horas extra', x + y, [['Valor de tu hora', h], ['Hora al 25%', h * 1.25], ['Hora al 35%', h * 1.35], ['Horas al 25%', x], ['Horas al 35%', y]], `Por ${n(pos(v.a) + pos(v.b))} horas extra te corresponden <strong>${$f(x + y)}</strong> brutos.`);
    },
    claves: [/horas? extra|sobretiempo/], desdeTexto: h => ({ sal: primero(h), a: h.horas || undefined })
  });

  T({
    id: 'feriado-trabajado', prioridad: 10, titulo: 'Pago por trabajar un feriado', corto: 'El triple si no te dan otro día.',
    desc: 'Calcula cuánto te deben pagar por trabajar en un feriado o en tu día de descanso sin descanso sustitutorio.',
    fuentes: [{ t: 'EY: cómo se calcula el pago de los feriados', url: 'https://www.ey.com/es_pe/newsroom/2026/01/feriados-2026-calcula-remuneracion-multas-incumplimiento' }], ayuda: 'Si trabajas en feriado y no te dan otro día libre, cobras tres veces: el día que ya viene en tu sueldo, el trabajo realizado y un recargo de 100%. Con descanso sustitutorio no hay pago extra. Los días no laborables compensables no son feriados.',
    campos: [sal(), af(), num('k', 'Días trabajados', 1, 'días'), siNo('d', '¿Te dieron otro día libre?')],
    calcular(v) {
      const k = entero(v.k); if (!(v.sal > 0) || !k) return error('Completa sueldo y días.'); const x = conAF(v) / 30; if (v.d === 'si') return salida('Pago adicional', 0, [['Valor de tu día', x]], 'Te dieron un descanso sustitutorio, así que no corresponde un pago adicional.');
      return salida('Pago adicional a tu sueldo', x * 2 * k, [['Valor de tu día', x], ['Trabajo realizado', x * k], ['Recargo de 100%', x * k]], `Además de tu sueldo te deben <strong>${$f(x * 2 * k)}</strong>.`);
    },
    claves: [/feriado.*(trabaj|pag)|(trabaj|pag).*(feriado|domingo)/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 12, titulo: 'Sueldo por trabajo nocturno', corto: 'El piso de quien trabaja de 10 p. m. a 6 a. m.',
    desc: 'Revisa si tu sueldo cumple el mínimo del horario nocturno en Perú, que es 35% mayor que el sueldo mínimo.',
    fuentes: [F.rmvCambios], ayuda: `De 10 p. m. a 6 a. m. nadie puede ganar menos de la remuneración mínima más 35%: ${$f(D.rmv * 1.35)}. No es un recargo automático: si ya ganas más que eso, la ley no obliga a sumarlo. ${notaRMV}`,
    campos: [sal(1400), num('h', 'Noches que trabajas de cada 30 días', 30, 'días')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const p = Math.min(30, entero(v.h)) / 30, m = D.rmv * (1 + 0.35 * p), x = Math.max(0, m - v.sal);
      return salida(x ? 'Te falta para el mínimo' : 'Mínimo nocturno', x || m, [['Mínimo que te corresponde', m], ['Tu sueldo', v.sal]], x ? `Tu sueldo está <strong>${$f(x)}</strong> por debajo del mínimo nocturno.` : 'Tu sueldo cumple el mínimo del horario nocturno.');
    },
    claves: [/nocturn|de noche/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'utilidades', prioridad: 9, titulo: 'Calculadora de utilidades', corto: 'Tu parte según días y sueldo.',
    desc: 'Calcula tus utilidades en Perú con la renta de la empresa, los días que trabajaste y lo que ganaste en el año.',
    fuentes: [{ t: 'El Peruano: cómo se reparten las utilidades', url: 'https://www.elperuano.pe/noticia/238509-reparto-de-utilidades-cuanto-deben-percibir-los-trabajadores-por-este-beneficio' }, { t: 'EY: pago de utilidades', url: 'https://www.ey.com/es_pe/newsroom/2022/02/necesitas-saber-pago-utilidades' }], ayuda: 'La empresa reparte un porcentaje de su renta antes de impuestos: 10% en pesca, telecomunicaciones e industria; 8% en minería, comercio y restaurantes; 5% en el resto. La mitad se reparte según los días trabajados y la otra mitad según lo que ganó cada uno. El tope son 18 sueldos. Solo están obligadas las empresas con más de 20 trabajadores que tuvieron ganancia.',
    campos: [din('r', 'Renta anual de la empresa antes de impuestos', 2000000), op('t', 'Actividad', '8', [['10', 'Pesca, telecomunicaciones o industria'], ['8', 'Minería, comercio o restaurantes'], ['5', 'Otras']]), num('td', 'Días trabajados por todos en el año', 15000, 'días', 'La suma de todo el personal.'), num('md', 'Días que trabajaste tú', 300, 'días'), din('tr', 'Sueldos de todos en el año', 1800000), din('mr', 'Lo que ganaste tú en el año', 35000), sal()],
    calcular(v) {
      if (!(v.r > 0 && v.td > 0 && v.tr > 0)) return error('Completa los datos de la empresa: están en tu hoja de utilidades.'); const m = v.r * v.t / 100, a = m / 2 * pos(v.md) / v.td, b = m / 2 * pos(v.mr) / v.tr, tope = pos(v.sal) * 18, x = tope ? Math.min(a + b, tope) : a + b;
      return salida('Tus utilidades', x, [['Monto que reparte la empresa', m], ['Por días trabajados', a], ['Por remuneraciones', b], tope && ['Tope de 18 sueldos', tope]], [`Te corresponden <strong>${$f(x)}</strong> antes de quinta categoría.`, 'Se pagan dentro de los 30 días que siguen al vencimiento de la declaración anual de la empresa.']);
    },
    claves: [/utilidades/], desdeTexto: h => ({ r: primero(h) })
  });

  T({
    id: 'valor-hora', prioridad: 12, titulo: 'Cuánto vale tu hora de trabajo', corto: 'Por hora, por día y con beneficios.',
    desc: 'Pasa tu sueldo mensual a valor por día y por hora, y mira cuánto vale de verdad con gratificaciones y CTS.',
    fuentes: [F.cts], ayuda: 'El día es el sueldo entre 30 y la hora, el día entre tu jornada. El valor con beneficios suma dos gratificaciones con 9% y la CTS del año, y lo reparte entre las horas que trabajas, descontando un mes de vacaciones.',
    campos: [sal(), num('j', 'Horas por día', 8, 'horas'), num('s', 'Días por semana', 6, 'días')],
    calcular(v) { if (!(v.sal > 0 && v.j > 0 && v.s > 0)) return error('Completa los datos.'); const a = v.sal * (12 + 2.18 + 14 / 12), h = v.j * v.s * (365 - 30) / 7; return salida('Valor de tu hora', v.sal / 30 / v.j, [['Valor de tu día', v.sal / 30], ['Tu año completo, con beneficios', a], ['Por hora trabajada, con beneficios', a / h]], `Tu hora vale <strong>${$f(v.sal / 30 / v.j)}</strong> para descuentos y horas extra, y ${$f(a / h)} si cuentas todo lo que recibes en el año.`); },
    claves: [/(vale|valor).*hora|por hora/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'descuento-por-faltas', prioridad: 12, titulo: 'Descuento por faltas y tardanzas', corto: 'Cuánto baja tu sueldo si faltas.',
    desc: 'Calcula cuánto te pueden descontar por faltar o llegar tarde al trabajo, con la parte del descanso semanal.',
    fuentes: [{ t: 'D. Leg. 713: descansos remunerados', url: 'https://www.gob.pe/mtpe' }], ayuda: 'Por cada falta se descuenta un día (sueldo entre 30) y un sexto del descanso semanal, porque el domingo se gana trabajando la semana. Las tardanzas se descuentan por minuto.',
    campos: [sal(), num('d', 'Días que faltaste', 1, 'días'), num('m', 'Minutos de tardanza', 20, 'minutos'), num('j', 'Horas de tu jornada diaria', 8, 'horas')],
    calcular(v) { if (!(v.sal > 0 && v.j > 0)) return error('Completa los datos.'); const x = v.sal / 30, a = x * pos(v.d), b = x / 6 * pos(v.d), c = x / v.j / 60 * pos(v.m); return salida('Descuento', a + b + c, [['Por los días', a], ['Por el descanso semanal', b], ['Por tardanzas', c], ['Sueldo que queda', v.sal - a - b - c]], `Te pueden descontar hasta <strong>${$f(a + b + c)}</strong>.`); },
    claves: [/falt(a|e|o|ar)|tardanza/], desdeTexto: h => ({ sal: primero(h), d: h.dias || undefined })
  });

  T({
    id: 'descanso-medico', prioridad: 10, titulo: 'Pago por descanso médico', corto: 'Los primeros 20 días los paga la empresa.',
    desc: 'Calcula cuánto cobras durante un descanso médico: qué días paga tu empleador y qué días cubre EsSalud.',
    fuentes: [{ t: 'Subsidio por incapacidad temporal de EsSalud', url: 'https://perugestiona.pe/derechos-laborales/subsidio-incapacidad-temporal/' }], ayuda: 'Los primeros 20 días del año los paga tu empleador con tu sueldo completo. Desde el día 21 paga EsSalud, con el promedio diario de tus últimos 12 meses. El máximo son 11 meses y 10 días seguidos. Dividimos entre 360 porque el reglamento no fija el divisor.',
    campos: [sal(), din('t', 'Suma de tus 12 últimos sueldos', 35000, 'Con gratificaciones no: solo lo afecto a EsSalud.'), num('d', 'Días de descanso', 45, 'días'), num('u', 'Días de descanso ya usados este año', 0, 'días')],
    calcular(v) { const d = Math.min(340, entero(v.d)); if (!(v.sal > 0) || !d) return error('Completa sueldo y días.'); const e = Math.min(d, Math.max(0, 20 - entero(v.u))), s = d - e, a = v.sal / 30 * e, b = pos(v.t) / 360 * s; return salida('Cobras por el descanso', a + b, [[`Paga tu empleador (${e} días)`, a], [`Paga EsSalud (${s} días)`, b]], `Por ${d} días de descanso recibes cerca de <strong>${$f(a + b)}</strong> brutos.`, { barra: [['Empleador', a, COR.a], ['EsSalud', b, COR.d]] }); },
    claves: [/descanso medico|incapacidad|enferm/], desdeTexto: h => ({ sal: primero(h), t: h.montos[0] ? h.montos[0] * 12 : undefined, d: h.dias || undefined })
  });

  T({
    id: 'licencia-maternidad', prioridad: 10, titulo: 'Licencia y subsidio por maternidad', corto: '98 días: fechas y monto.',
    desc: 'Calcula las fechas de tu licencia por maternidad, cuánto paga EsSalud y el bono por lactancia.',
    fuentes: [{ t: 'Subsidio por maternidad de EsSalud', url: 'https://sueldojusto.pe/blog/subsidio-maternidad-essalud/' }, { t: 'Subsidio por lactancia', url: 'https://www.buk.pe/blog/subsidio-por-lactancia' }], ayuda: `Son 98 días: 49 antes y 49 después del parto. Con parto múltiple o un bebé con discapacidad se suman 30. El subsidio es el promedio diario de tus 12 últimos sueldos (la suma dividida entre 360) por los días de licencia. El bono por lactancia es de ${$f(D.lactancia)} por bebé.`,
    campos: [din('t', 'Suma de tus 12 últimos sueldos', 30000), dt('p', 'Fecha probable de parto', '2027-04-20'), num('b', 'Bebés', 1), siNo('x', '¿Bebé con discapacidad?')],
    calcular(v) { const p = parse(v.p), b = Math.max(1, entero(v.b)); if (!(v.t > 0) || !p) return error('Completa los sueldos y la fecha.'); const d = 98 + (b > 1 || v.x === 'si' ? 30 : 0), s = v.t / 360 * d, i = mas(p, -49); return salida('Subsidio por maternidad', s, [['Días de licencia', d, 'entero'], ['Empieza', fecha(i), 'texto'], ['Termina', fecha(mas(i, d - 1)), 'texto'], ['Bono por lactancia', D.lactancia * b]], [`EsSalud paga <strong>${$f(s)}</strong> por ${d} días.`, 'Puedes pasar parte del descanso de antes del parto para después, con autorización médica.']); },
    claves: [/maternidad|embaraz|prenatal/], desdeTexto: h => ({ t: h.montos[0] ? h.montos[0] * 12 : undefined })
  });

  T({
    id: 'licencia-paternidad', prioridad: 11, titulo: 'Licencia por paternidad', corto: '10, 20 o 30 días según el caso.',
    desc: 'Mira cuántos días de licencia por paternidad te tocan, qué día vuelves al trabajo y cuánto vale ese descanso pagado.',
    fuentes: [{ t: 'SUNAFIL: licencia por paternidad', url: 'https://www.gob.pe/institucion/sunafil/noticias/1407863-atencion-padre-trabajador-conoce-en-que-casos-se-amplia-la-licencia-por-paternidad' }], ayuda: 'Son 10 días calendario seguidos. Suben a 20 si el parto fue prematuro o múltiple, y a 30 si el bebé nació con una enfermedad terminal o discapacidad severa, o si hay complicaciones graves en la salud de la madre. La paga tu empleador.',
    campos: [sal(), dt('i', 'Primer día de licencia', '2027-02-01'), op('c', 'Caso', '10', [['10', 'Parto normal o cesárea'], ['20', 'Prematuro o múltiple'], ['30', 'Enfermedad grave del bebé o la madre']])],
    calcular(v) { const i = parse(v.i); if (!(v.sal > 0) || !i) return error('Completa sueldo y fecha.'); return salida('Días de licencia', +v.c, [['Último día', fecha(mas(i, +v.c - 1)), 'texto'], ['Vuelves el', fecha(mas(i, +v.c)), 'texto'], ['Valor de esos días', v.sal / 30 * v.c]], `Te tocan <strong>${v.c} días</strong> pagados. Avisa a tu empleador con al menos 15 días de anticipación a la fecha probable de parto.`, { f: 'entero', u: 'días' }); },
    claves: [/paternidad|voy a ser papa/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'trabajadora-del-hogar', prioridad: 10, titulo: 'Pago a trabajadoras del hogar', corto: 'Sueldo, beneficios y EsSalud del año.',
    desc: 'Calcula cuánto cuesta y cuánto recibe una trabajadora del hogar en Perú: sueldo, gratificaciones, CTS, vacaciones, EsSalud y pensión.',
    fuentes: [{ t: 'Derechos de la trabajadora del hogar', url: 'https://modelo.pe/blog/derechos-trabajadora-del-hogar-2026/' }, F.rmv], ayuda: `La Ley 31047 le da los mismos derechos que al resto: por lo menos ${$f(D.rmv)} por jornada completa, dos gratificaciones de un sueldo, CTS de un sueldo por año y 30 días de vacaciones. El empleador paga además ${D.essalud}% a EsSalud. No sumamos la bonificación extraordinaria de las gratificaciones. ${notaRMV}`,
    campos: [din('sal', 'Sueldo mensual', D.rmv), num('h', 'Horas por semana', 48, 'horas'), op('sis', 'Pensión', 'onp', [['onp', 'ONP'], ['integra', 'AFP'], ['no', 'Todavía sin afiliar']])],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe el sueldo.'); const p = pension(v.sal, v.sis), es = Math.max(v.sal, v.h >= 24 ? D.rmv : 0) * D.essalud / 100, a = v.sal * 12, g = v.sal * 2, c = v.sal * 14 / 12, t = a + g + c + es * 12, m = D.rmv * (v.h >= 24 ? 1 : pos(v.h) / 48);
      return salida('Costo promedio por mes', t / 12, [['Ella recibe al mes', v.sal - p.total], ['Descuento de pensión', -p.total], ['EsSalud, lo pagas tú', es], ['Gratificaciones del año', g], ['CTS del año', c], ['Costo del año', t]], [`Cada mes cuesta cerca de <strong>${$f(t / 12)}</strong> si repartes los beneficios.`, v.sal < m - 0.5 ? `Ojo: el sueldo está por debajo del mínimo para esas horas (${$f(m)}).` : '']);
    },
    claves: [/(trabajadora|empleada) del hogar|empleada domestica|nana/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'practicantes', prioridad: 12, titulo: 'Pago a practicantes', corto: 'La subvención mínima según tus horas.',
    desc: 'Calcula la subvención mínima de una práctica preprofesional o profesional en Perú, y la media subvención de cada seis meses.',
    fuentes: [F.rmvCambios, { t: 'Ley 28518: modalidades formativas', url: 'https://www.gob.pe/mtpe' }], ayuda: `Con la jornada máxima la subvención no puede ser menor a ${$f(D.rmv)}: 30 horas por semana en la preprofesional y 48 en la profesional. Con menos horas es proporcional. Cada seis meses seguidos corresponde media subvención más, y al cumplir 12 meses, 15 días de descanso pagado. No hay descuento de AFP ni ONP. ${notaRMV}`,
    campos: [op('t', 'Tipo de práctica', '30', [['30', 'Preprofesional'], ['48', 'Profesional']]), num('h', 'Horas por semana', 30, 'horas'), num('m', 'Meses de práctica', 6, 'meses')],
    calcular(v) { const h = Math.min(+v.t, pos(v.h)); if (!h) return error('Escribe las horas por semana.'); const s = D.rmv * h / v.t, k = Math.floor(entero(v.m) / 6), d = Math.floor(entero(v.m) / 12); return salida('Subvención mínima al mes', s, [['Medias subvenciones', s / 2 * k], d && ['Descanso pagado', s / 2 * d], ['Total de la práctica', s * entero(v.m) + s / 2 * k]], [`Te deben pagar por lo menos <strong>${$f(s)}</strong> al mes.`, pos(v.h) > +v.t ? `La jornada máxima es de ${v.t} horas por semana.` : '']); },
    claves: [/practica(nte|s)|subvencion/], desdeTexto: h => ({ h: h.horas || undefined, m: h.meses || undefined })
  });

  const anual = (b, r) => { const k = r === 'g' ? 1 : r === 'p' ? 0.5 : 0, g = b * 2 * k; return { sueldos: b * 12, grati: g * 1.09, cts: (b + g / 12) * k, vac: b / 30 * (r === 'g' ? 30 : 15) }; };
  T({
    id: 'regimen-mype', prioridad: 11, titulo: 'Beneficios en micro y pequeña empresa', corto: 'Compara los tres regímenes.',
    desc: 'Compara cuánto ganas al año con el mismo sueldo en el régimen general, en una pequeña empresa y en una microempresa.',
    fuentes: [F.mype], ayuda: 'Pequeña empresa: media gratificación, media CTS y 15 días de vacaciones. Microempresa: solo 15 días de vacaciones, sin gratificación ni CTS. Valen para empresas inscritas en el REMYPE y para quienes entraron después de la inscripción.',
    campos: [sal(2000), reg()],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const tot = r => { const a = anual(v.sal, r); return a.sueldos + a.grati + a.cts; }, a = anual(v.sal, v.reg), t = tot(v.reg);
      return salida('Recibes en el año, bruto', t, [['Sueldos', a.sueldos], ['Gratificaciones con bonificación', a.grati], ['CTS', a.cts], ['Días de vacaciones', v.reg === 'g' ? 30 : 15, 'entero'], ['Diferencia con el régimen general', t - tot('g')]], `Con ${$f(v.sal)} al mes recibes <strong>${$f(t)}</strong> en el año, como si ganaras ${$f(t / 12)} por mes.`, { ranking: { titulo: 'El mismo sueldo en los tres regímenes', filas: REG.map(r => ({ id: r[0], l: r[1], v: tot(r[0]) })), actual: v.reg } });
    },
    claves: [/remype|microempresa|pequena empresa/], desdeTexto: h => ({ sal: primero(h), reg: /micro/.test(h.texto) ? 'm' : 'p' })
  });

  T({
    id: 'construccion-civil', prioridad: 10, titulo: 'Jornal de construcción civil 2027', corto: 'La semana de operario, oficial y peón.',
    desc: 'Calcula el pago semanal en construcción civil con los jornales de 2027: jornal básico, dominical, BUC y movilidad.',
    fuentes: [{ t: 'Jornales de construcción civil 2027', url: 'https://www.mba.com.pe/recursos/construccion/jornales-construccion-civil-2027/' }], ayuda: `Jornales básicos desde el 1 de enero de 2027: operario ${$f(D.civil.operario[0])}, oficial ${$f(D.civil.oficial[0])} y peón ${$f(D.civil.peon[0])}. La BUC es 32% del básico para el operario y 30% para los demás. La movilidad es de ${$f(D.civil.movilidad)} por día trabajado. El domingo se gana en proporción a los días de la semana. No incluye altura, horas extra ni asignación escolar (30 jornales al año por hijo). El descuento de Conafovicer es 2% del básico.`,
    campos: [op('c', 'Categoría', 'operario', [['operario', 'Operario'], ['oficial', 'Oficial'], ['peon', 'Peón']]), num('d', 'Días trabajados en la semana', 6, 'días'), op('sis', 'Pensión', 'onp', [['onp', 'ONP'], ['integra', 'AFP']])],
    calcular(v) {
      const d = Math.min(6, entero(v.d)); if (!d) return error('Escribe los días trabajados.'); const [j, b] = D.civil[v.c], ba = j * d, dom = j * d / 6, buc = j * b / 100 * d, mo = D.civil.movilidad * d, bruto = ba + dom + buc, p = pension(bruto, v.sis).total, cf = (ba + dom) * 0.02;
      return salida('Recibes por la semana', bruto + mo - p - cf, [['Jornales', ba], ['Dominical', dom], ['BUC', buc], ['Movilidad', mo], ['Pensión', -p], ['Conafovicer', -cf]], `Por ${d} días de ${v.c === 'peon' ? 'peón' : v.c} recibes cerca de <strong>${$f(bruto + mo - p - cf)}</strong>, antes de quinta categoría.`);
    },
    claves: [/construccion civil|operario|jornal|peon\b/], desdeTexto: h => ({ c: /oficial/.test(h.texto) ? 'oficial' : /peon/.test(h.texto) ? 'peon' : 'operario' })
  });

  T({
    id: 'regimen-agrario', prioridad: 12, titulo: 'Jornal del régimen agrario', corto: 'Con gratificación, CTS y BETA.',
    desc: 'Calcula el pago diario y mensual de un trabajador agrario en Perú: jornal básico, gratificación, CTS y bono BETA.',
    fuentes: [{ t: 'Régimen laboral agrario 2026', url: 'https://www.perucontable.com/laboral/regimen-laboral-agrario-2/' }, F.rmvCambios], ayuda: `El jornal básico mínimo es la remuneración mínima entre 30: ${$f(D.rmv / 30)}. Se le puede sumar 16.66% por gratificaciones y 9.72% por CTS, si eliges cobrarlas día a día. La BETA es 30% de la remuneración mínima al mes (${$f(D.rmv * 0.3)}) y va en proporción a los días. ${notaRMV}`,
    campos: [din('j', 'Jornal básico por día', D.rmv / 30), num('d', 'Días pagados en el mes', 30, 'días', 'Con descansos y feriados.'), op('p', 'Gratificación y CTS', 's', [['s', 'Cada día'], ['n', 'En julio, diciembre y mayo']])],
    calcular(v) { if (!(v.j > 0)) return error('Escribe tu jornal.'); const g = v.p === 's' ? v.j * 0.1666 : 0, c = v.p === 's' ? v.j * 0.0972 : 0, b = D.rmv * 0.3 / 30, t = v.j + g + c + b, d = Math.min(31, entero(v.d)); return salida('Pago del mes, bruto', t * d, [['Jornal básico', v.j], ['Gratificación por día', g], ['CTS por día', c], ['BETA por día', b], ['Total por día', t]], [`Cada día suma <strong>${$f(t)}</strong>.`, v.j < D.rmv / 30 - 0.01 ? 'Ojo: el jornal básico está por debajo del mínimo.' : 'El descuento de pensión se hace sobre el jornal básico, no sobre la BETA.']); },
    claves: [/agrari|\bbeta\b|agroexport/], desdeTexto: h => ({ j: primero(h) })
  });

  T({
    id: 'gratificacion-cas', prioridad: 10, titulo: 'Gratificación y CTS para CAS', corto: 'El porcentaje que toca cada año hasta 2030.',
    desc: 'Calcula la gratificación y la CTS de los trabajadores CAS, que suben por etapas desde 2026 hasta llegar al sueldo completo en 2030.',
    fuentes: [{ t: 'El Peruano: gratificaciones y CTS del personal CAS', url: 'https://elperuano.pe/noticia/300844-presidente-balcazar-establece-marco-legal-para-el-pago-de-gratificaciones-y-cts-al-personal-cas' }], ayuda: 'La Ley 32563 y el D.S. 142-2026-EF dan a los CAS dos gratificaciones al año y CTS al terminar el vínculo. El porcentaje del sueldo es de 10% en 2026, 20% en 2027, 30% en 2028, 50% en 2029 y 100% desde 2030. Reemplaza al aguinaldo. En 2026 cada gratificación completa no baja de S/ 300; ese piso solo figura para ese año.',
    campos: [din('sal', 'Remuneración mensual CAS', 3000), op('y', 'Año', '2027', Object.keys(D.cas).map(y => [y, y])), num('m', 'Meses trabajados en el semestre', 6, 'meses'), num('a', 'Años de servicio que cuentan para la CTS', 1, 'años')],
    calcular(v) { if (!(v.sal > 0)) return error('Escribe tu remuneración.'); const p = D.cas[v.y], g = Math.max(v.sal * p / 100, v.y === '2026' ? 300 : 0) * Math.min(6, entero(v.m)) / 6; return salida('Cada gratificación', g, [['Porcentaje del año', p, 'pct'], ['Las dos, con el semestre completo', Math.max(v.sal * p / 50, v.y === '2026' ? 600 : 0)], ['CTS si terminas ese año', v.sal * p / 100 * entero(v.a)]], `En ${v.y} te corresponden <strong>${$f(g)}</strong> por gratificación.`); },
    claves: [/\bcas\b/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'embargo-de-sueldo', prioridad: 11, titulo: 'Cuánto te pueden embargar del sueldo', corto: 'El límite por deudas y por alimentos.',
    desc: 'Calcula la parte de tu sueldo que te pueden embargar por una deuda común o por pensión de alimentos en Perú.',
    fuentes: [{ t: 'Embargo de sueldo: topes legales 2026', url: 'https://modelo.pe/blog/embargo-de-sueldo-topes-legales-2026/' }, { t: 'SUNAT: bienes inembargables', url: 'https://orientacion.sunat.gob.pe/2917-bienes-inembargables-personas' }], ayuda: `Por deudas comunes, el sueldo es intocable hasta 5 URP (${$f(D.uit * 0.5)}). De lo que pase de ahí, solo se puede embargar la tercera parte. Por alimentos el límite sube a 60% del total de ingresos, descontando lo que manda la ley. La URP es el 10% de la UIT. ${notaUIT}`,
    campos: [sal(4500), sis(), op('t', 'Motivo', 'd', [['d', 'Deuda con un banco o persona'], ['a', 'Pensión de alimentos']])],
    calcular(v) { if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const r = neto(v.sal, v.sis).neto, x = v.t === 'a' ? r * 0.6 : Math.max(0, v.sal - D.uit * 0.5) / 3; return salida('Máximo embargable al mes', x, [['Sueldo después de ley', r], v.t === 'd' && ['Parte intocable', Math.min(v.sal, D.uit * 0.5)], ['Te queda por lo menos', r - x]], x ? `Te pueden embargar hasta <strong>${$f(x)}</strong> al mes.` : 'Tu sueldo no pasa de 5 URP: no te lo pueden embargar por una deuda común.'); },
    claves: [/embarg/], desdeTexto: h => ({ sal: primero(h), t: /aliment/.test(h.texto) ? 'a' : undefined })
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 12, titulo: 'Aumento de sueldo contra la inflación', corto: 'Si de verdad ganas más.',
    desc: 'Compara tu aumento con la inflación de Perú y mira cuánto sube tu sueldo neto y tu poder de compra.',
    fuentes: [{ t: 'INEI: inflación de noviembre de 2026', url: 'https://amcham.org.pe/news/inflacion-anual-alcanza-627-en-noviembre-ante-fuerte-incremento-de-precios-de-alimentos/' }], ayuda: `La inflación de los últimos 12 meses fue de ${D.inflacion}% en todo el país y de 6.27% en Lima, a noviembre de 2026. El aumento real compara el sueldo nuevo con el que necesitarías para comprar lo mismo.`,
    campos: [sal(), din('nu', 'Sueldo nuevo', 2700), pct('i', 'Inflación desde tu último aumento', D.inflacion), sis()],
    calcular(v) { if (!(v.sal > 0 && v.nu > 0)) return error('Escribe los dos sueldos.'); const e = v.sal * (1 + pos(v.i) / 100), r = (v.nu / e - 1) * 100, a = neto(v.sal, v.sis).neto, b = neto(v.nu, v.sis).neto; return salida('Aumento real', r, [['Aumento en tu boleta', (v.nu / v.sal - 1) * 100, 'pct'], ['Sueldo para empatar la inflación', e], ['Más por mes, en la mano', b - a]], r >= 0 ? `Tu sueldo compra <strong>${n(r, 1)}% más</strong> que antes.` : `Aunque subió, tu sueldo compra <strong>${n(-r, 1)}% menos</strong>: te faltan ${$f(e - v.nu)} para empatar.`, { f: 'pct' }); },
    claves: [/aument(o|aron)/], desdeTexto: h => ({ sal: primero(h), nu: h.montos[1] })
  });

  T({
    id: 'sueldo-anual', prioridad: 13, titulo: 'Cuánto ganas en todo el año', corto: 'Sueldos, gratificaciones y CTS, en la mano.',
    desc: 'Suma tus sueldos, gratificaciones y CTS del año y mira cuánto te queda después de descuentos.',
    fuentes: [F.quinta, F.cts], ayuda: `Suma 12 sueldos, dos gratificaciones con 9% y la CTS. Las gratificaciones y la CTS no pagan pensión. La quinta se calcula sobre sueldos, gratificaciones y bonificación. ${notaUIT}`,
    campos: [sal(3000), af(), sis(), reg()],
    calcular(v) { if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const b = conAF(v), a = anual(b, v.reg), p = pension(b, v.sis).total * 12, q = quintaAnual(a.sueldos + a.grati), t = a.sueldos + a.grati + a.cts - p - q; return salida('Recibes en el año', t, [['12 sueldos', a.sueldos], ['Gratificaciones con bonificación', a.grati], ['CTS', a.cts], ['Pensión', -p], ['Quinta categoría', 0 - q], ['Promedio por mes', t / 12]], `En el año te quedan <strong>${$f(t)}</strong>, como si recibieras ${$f(t / 12)} cada mes.`); },
    claves: [/(gano|ganas|sueldo).*(al ano|anual)/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'planilla-o-recibo', prioridad: 11, titulo: '¿Planilla o recibo por honorarios?', corto: 'Cuánto tendrías que facturar para empatar.',
    desc: 'Compara un sueldo en planilla con un pago por recibo por honorarios y mira cuál deja más dinero en el año.',
    fuentes: [F.quinta, F.cts, F.uit], ayuda: `En planilla sumamos sueldos, gratificaciones y CTS, y restamos pensión y quinta. Con recibos restamos el impuesto anual de cuarta: se descuenta 20% del ingreso (hasta 24 UIT) y 7 UIT, y al resto se aplica la escala. El recibo no incluye pensión, seguro ni vacaciones: réstalos si los pagas tú. ${notaUIT}`,
    campos: [din('p', 'Sueldo bruto en planilla', 3000), sis(), din('h', 'Monto mensual del recibo', 3800), din('g', 'Seguro y pensión que pagarías tú', 200)],
    calcular(v) {
      if (!(v.p > 0 && v.h > 0)) return error('Escribe los dos montos.'); const a = anual(v.p, 'g'), x = a.sueldos + a.grati + a.cts - pension(v.p, v.sis).total * 12 - quintaAnual(a.sueldos + a.grati), rec = m => { const b = m * 12; return b - escala(Math.max(0, b - Math.min(b * 0.2, 24 * D.uit) - 7 * D.uit)).imp - pos(v.g) * 12; }, y = rec(v.h);
      let lo = 0, hi = v.p * 4; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (rec(m) < x) lo = m; else hi = m; }
      return salida('Diferencia al año', Math.abs(x - y), [['Planilla, neto del año', x], ['Recibos, neto del año', y], ['Recibo mensual para empatar', hi]], [x > y ? `Te conviene <strong>planilla</strong>: deja ${$f(x - y)} más al año.` : `Con recibos te quedan <strong>${$f(y - x)}</strong> más al año.`, 'En planilla también tienes 30 días de vacaciones pagadas, EsSalud y aportes para tu pensión.']);
    },
    claves: [/planilla o recibo|(recibo|honorarios).*(planilla|conviene)|planilla.*recibo/], desdeTexto: h => ({ p: primero(h), h: h.montos[1] })
  });

  T({
    id: 'costo-trabajador', cat: 'negocios', prioridad: 10, titulo: 'Cuánto cuesta un trabajador en planilla', corto: 'Sueldo, beneficios y EsSalud.',
    desc: 'Calcula el costo real de contratar a alguien en Perú según el régimen de tu empresa: sueldo, EsSalud, gratificaciones y CTS.',
    fuentes: [F.mype, F.rmvCambios], ayuda: `El empleador paga ${D.essalud}% a EsSalud, con un mínimo de ${$f(D.rmv * 0.09)}. En la microempresa puede ser SIS, con un pago mensual menor que no sumamos. No incluye SCTR, Senati ni seguro de vida. ${notaRMV}`,
    campos: [sal(D.rmv), af(), reg(), num('k', 'Trabajadores', 1)],
    calcular(v) { const k = entero(v.k); if (!(v.sal > 0) || !k) return error('Completa sueldo y trabajadores.'); const b = conAF(v), a = anual(b, v.reg), es = v.reg === 'm' ? 0 : Math.max(b, D.rmv) * 0.09 * 12, t = a.sueldos + a.grati + a.cts + es; return salida('Costo promedio por mes', t / 12 * k, [['Sueldo', b * k], ['EsSalud', es / 12 * k], ['Gratificaciones, por mes', a.grati / 12 * k], ['CTS, por mes', a.cts / 12 * k], ['Costo del año', t * k], ['Costo sobre el sueldo', (t / 12 / b - 1) * 100, 'pct']], `Cada ${$f(b)} de sueldo te cuestan <strong>${$f(t / 12)}</strong> al mes.`, { barra: [['Sueldo', b, COR.a], ['EsSalud', es / 12, COR.b], ['Gratificaciones', a.grati / 12, COR.c], ['CTS', a.cts / 12, COR.d]].filter(x => x[1]) }); },
    claves: [/cuesta.*(trabajador|empleado)|costo.*(trabajador|empleado|planilla)|contratar/], desdeTexto: h => ({ sal: primero(h) })
  });
})();
