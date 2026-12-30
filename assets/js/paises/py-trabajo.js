/* Paraguay: sueldo y trabajo */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, F, entero, pos, diasVacaciones, diasPreaviso, aniosIndem, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const sal = (v = 4000000, nota = 'Antes del descuento del IPS.') => din('sal', 'Sueldo bruto por mes', v, nota);
  const falta = v => !(v.sal > 0) && error('Escribí tu sueldo.');
  const IPS = D.ips / 100, PAT = D.ipsPatronal / 100;
  const conSal = h => ({ sal: primero(h) });
  const F_DOM = { t: 'Yo Facturo: trabajo doméstico', url: 'https://yo-facturo.com/blog/trabajo-domestico-paraguay/' };
  const F_BON = { t: 'Yo Facturo: bonificación familiar', url: 'https://yo-facturo.com/blog/bonificacion-familiar-paraguay/' };
  const F_MAT = { t: 'ABC Color: Ley 5508/15 de maternidad y paternidad', url: 'https://www.abc.com.py/especiales/fin-de-semana/2019/09/13/ley-de-maternidad-todas-las-disposiciones-en-vigor/' };
  const F_MIC = { t: 'Resolución MTESS 220/2026: microempresas', url: 'https://impuestospy.com/impuestos/resolucion-mtess-n-220-2026' };

  T({
    id: 'sueldo-liquido', prioridad: 9, titulo: 'Calculadora de sueldo líquido con IPS', tituloCorto: 'Sueldo líquido', corto: 'Lo que cobrás después del 9 % del IPS.',
    desc: 'Poné tu sueldo bruto y mirá cuánto te descuentan de IPS, cuánto cobrás en la mano y si te toca pagar IRP.',
    fuentes: [F.ips, F.irp], ayuda: 'Del sueldo se descuenta 9 % para el IPS. El empleador pone otro 16,5 %, que no sale de tu bolsillo. El IRP no se descuenta del sueldo: lo declara cada persona una vez por año, si sus ingresos pasan los 80 millones.',
    campos: [sal(), din('otros', 'Otros descuentos del mes', 0, 'Cooperativa, sindicato, adelantos, embargo…'), din('bon', 'Bonificación familiar que cobrás', 0, 'No paga IPS.')],
    calcular(v) {
      if (falta(v)) return falta(v);
      const i = v.sal * IPS, q = v.sal - i - pos(v.otros) + pos(v.bon);
      return salida('Sueldo líquido', q, [['Sueldo bruto', v.sal], ['IPS (9 %)', -i], pos(v.otros) && ['Otros descuentos', -v.otros], pos(v.bon) && ['Bonificación familiar', v.bon], ['Aporte de tu empleador (16,5 %)', v.sal * PAT]],
        [`De ${$f(v.sal)} te quedan <strong>${$f(q)}</strong> en la mano.`, v.sal * 12 > D.irpPiso ? 'En el año pasás los 80 millones: te toca declarar IRP, aunque con tus gastos podés pagar poco o nada.' : 'Con este sueldo no llegás a los 80 millones por año, así que no pagás IRP.'],
        { barra: [['Líquido', q, COR.a], ['IPS', i, COR.c]] });
    },
    claves: [/(sueldo|salario) (liquido|en mano|neto)|cuanto me (queda|descuentan)|si gano|gano \d|descuento.*ips/], desdeTexto: conSal
  });

  T({
    id: 'sueldo-bruto', prioridad: 12, titulo: 'De sueldo líquido a bruto', corto: 'Qué sueldo pedir para cobrar lo que querés.',
    desc: 'Decinos cuánto querés cobrar en la mano y te mostramos el sueldo bruto que tenés que negociar y lo que le cuesta a la empresa.',
    fuentes: [F.ips], ayuda: 'Divide lo que querés cobrar por 0,91, porque el IPS se lleva 9 %.',
    campos: [din('liq', 'Sueldo líquido que querés', 4000000)],
    calcular(v) {
      if (!(v.liq > 0)) return error('Escribí cuánto querés cobrar.');
      const s = v.liq / (1 - IPS);
      return salida('Sueldo bruto a pedir', s, [['IPS (9 %)', -s * IPS], ['Costo mensual para la empresa', s * (1 + PAT)]], [`Pedí <strong>${$f(s)}</strong> para cobrar ${$f(v.liq)}.`, s < D.sm ? `Está por debajo del salario mínimo de jornada completa (${$f(D.sm)}).` : '']);
    },
    claves: [/liquido a bruto|que (bruto|sueldo) (pido|pedir)|quiero (cobrar|ganar)/], desdeTexto: h => ({ liq: primero(h) })
  });

  const TIPO = { d: ['Diurna (6 a 20 h)', D.sm, 8], n: ['Nocturna (20 a 6 h)', D.sm * 1.3, 7] };
  T({
    id: 'salario-minimo', prioridad: 8, titulo: 'Salario mínimo en Paraguay por mes, día y hora', tituloCorto: 'Salario mínimo', corto: 'Vigente desde julio de 2026.',
    desc: `El salario mínimo es de ${$f(D.sm)} por mes desde el 1 de julio de 2026. Calculá cuánto corresponde por tus días u horas, de día o de noche.`,
    fuentes: [F.decreto, F.sm], ayuda: `El jornalero cobra ${$f(D.jornal)} por día trabajado, que es el salario mensual dividido 26. Quien cobra por mes tiene un valor diario de una treintava parte. La jornada nocturna suma 30 % y es de 7 horas. A tiempo parcial (de 16 a 32 horas por semana) la hora mínima es más alta.`,
    campos: [op('t', 'Tipo de pago', 'm', [['m', 'Días del mes'], ['j', 'Jornales'], ['h', 'Horas'], ['p', 'Horas a tiempo parcial']]), num('c', 'Cantidad de días u horas', 30), op('n', 'Jornada', 'd', [['d', 'De día'], ['n', 'De noche']])],
    calcular(v) {
      const [, m, h] = TIPO[v.n], k = v.n === 'n' ? 1.3 : 1, u = { m: m / 30, j: D.jornal * k, h: m / 30 / h, p: v.n === 'n' ? D.parcial.noche : D.parcial.dia }[v.t], x = u * pos(v.c);
      return salida('Mínimo que corresponde', x, [['Valor por unidad', u], ['Líquido, sin el 9 % del IPS', x * (1 - IPS)], ['Mínimo mensual de esa jornada', m], ['Valor de la hora', m / 30 / h]], `Por ${n(pos(v.c))} ${v.t === 'm' || v.t === 'j' ? 'días' : 'horas'} no te pueden pagar menos de <strong>${$f(x)}</strong>.`);
    },
    claves: [/(salario|sueldo) minimo|minimo (legal|vigente)|jornal minimo/]
  });

  T({
    id: 'valor-hora', prioridad: 16, titulo: 'Cuánto vale tu día y tu hora de trabajo', tituloCorto: 'Valor de tu día y tu hora', corto: 'De sueldo mensual a día y hora.',
    desc: 'Pasá tu sueldo mensual a valor por día y por hora, que es la base para horas extra, vacaciones, descuentos por faltas y despido.',
    fuentes: [F.sm, F.codigo], ayuda: 'El día de un mensualero es el sueldo dividido 30. La hora es ese valor dividido por las horas de tu jornada: 8 de día, 7 de noche.',
    campos: [sal(), num('h', 'Horas por día', 8, 'horas'), num('f', 'Días que faltaste sin permiso', 0, 'días')],
    calcular(v) {
      if (falta(v)) return falta(v); if (!(v.h > 0)) return error('Poné tus horas por día.');
      const j = v.sal / 30, x = j / v.h;
      return salida('Valor de tu hora', x, [['Valor de tu día', j], ['Hora extra de día (+50 %)', x * 1.5], ['Hora del salario mínimo', D.sm / 240], pos(v.f) && ['Descuento por los días faltados', -j * v.f]], `Tu hora vale <strong>${$f(x)}</strong> y tu día, ${$f(j)}.`);
    },
    claves: [/valor.*hora|cuanto (vale|gano).*hora|sueldo por (hora|dia)/], desdeTexto: conSal
  });

  T({
    id: 'aguinaldo', prioridad: 8, titulo: 'Calculadora de aguinaldo en Paraguay', tituloCorto: 'Aguinaldo', corto: 'La doceava parte de lo ganado en el año.',
    desc: 'Calculá tu aguinaldo entero o proporcional, con horas extra y comisiones, y mirá hasta cuándo tienen que pagarlo.',
    fuentes: [F.aguinaldo, { t: 'Última Hora: embargos y descuentos sobre el aguinaldo', url: 'https://www.ultimahora.com/aguinaldo-2026-me-pueden-descontar-o-embargar-por-deudas' }],
    ayuda: 'Se suma todo lo ganado en el año (sueldos, horas extra, comisiones y otros pagos por tu trabajo) y se divide por 12. No entran la bonificación familiar, los viáticos ni lo que pagó el IPS por reposo. No se le descuenta IPS. Se paga hasta el 31 de diciembre.',
    campos: [sal(4000000, 'El promedio del año, antes del IPS.'), num('m', 'Meses trabajados en el año', 12, 'meses'), din('ex', 'Horas extra, comisiones y otros pagos del año', 0)],
    calcular(v) {
      if (falta(v)) return falta(v);
      const m = Math.min(12, pos(v.m)), t = v.sal * m + pos(v.ex), x = t / 12;
      return salida('Aguinaldo', x, [['Ganado en el año', t], ['Dividido 12', x]], [`Te corresponden <strong>${$f(x)}</strong>${m < 12 ? `, la parte proporcional a ${n(m, 1)} meses` : ''}. No lleva descuento del IPS.`, 'Si no te pagan hasta el 31 de diciembre podés reclamar en el Ministerio de Trabajo.']);
    },
    claves: [/aguinaldo/], desdeTexto: h => ({ sal: primero(h), m: h.meses })
  });

  T({
    id: 'sueldo-anual', prioridad: 30, titulo: 'Cuánto ganás en todo el año', corto: 'Doce sueldos, aguinaldo y bonificación.',
    desc: 'Sumá los 12 sueldos líquidos, el aguinaldo y la bonificación familiar, y mirá si pasás el monto desde el que se declara IRP.',
    fuentes: [F.ips, F.irp], ayuda: 'El aguinaldo no paga IPS ni IRP. La cuenta de los 80 millones se hace con los sueldos, antes de descuentos.',
    campos: [sal(), din('ex', 'Horas extra y comisiones por mes', 0), din('bon', 'Bonificación familiar por mes', 0)],
    calcular(v) {
      if (falta(v)) return falta(v);
      const b = v.sal + pos(v.ex), l = b * (1 - IPS) * 12, t = l + b + pos(v.bon) * 12;
      return salida('Líquido del año', t, [['12 sueldos líquidos', l], ['Aguinaldo', b], pos(v.bon) && ['Bonificación familiar', v.bon * 12], ['Promedio por mes', t / 12], ['Sueldos del año, sin aguinaldo', b * 12]], [`En el año te entran <strong>${$f(t)}</strong>, como si cobraras ${$f(t / 12)} por mes.`, b * 12 > D.irpPiso ? 'Pasás los 80 millones: tenés que declarar IRP en marzo.' : 'No llegás a los 80 millones que obligan a declarar IRP.'], { barra: [['Sueldos', l, COR.a], ['Aguinaldo', b, COR.c]] });
    },
    claves: [/(sueldo|gano|ingreso).*(anual|al ano|por ano|todo el ano)/], desdeTexto: conSal
  });

  /* ---------- Salida del trabajo ---------- */
  const FECHAS = [dt('ini', 'Fecha de ingreso', '2022-03-01'), dt('fin', 'Último día de trabajo', '2027-01-15')];
  const RESTO = [num('dt', 'Días trabajados sin cobrar', 15, 'días'), num('vac', 'Días de vacaciones ya ganados y sin tomar', 0, 'días')];
  const antig = v => { const a = parse(v.ini), b = parse(v.fin); return a && b && b > a ? { a, b, anios: (dias(a, b) + 1) / 365.25 } : null; };
  const MAL = error('Revisá las fechas: la de salida tiene que ser posterior al ingreso.');
  /* Aguinaldo desde el 1 de enero y vacaciones del año en curso, que se pagan en proporción solo si el corte es del empleador (art. 221) */
  function finiquito(v, e, empleador) {
    const j = v.sal / 30, y = e.b.getFullYear(), ini = e.a > new Date(y, 0, 1) ? e.a : new Date(y, 0, 1), frac = e.anios % 1;
    const r = { dt: j * pos(v.dt), vac: j * pos(v.vac), prop: empleador ? j * diasVacaciones(e.anios) * frac : 0, ag: v.sal / 12 * (dias(ini, e.b) + 1) / 30.4375 };
    r.ips = r.dt * IPS; r.total = r.dt + r.vac + r.prop + r.ag - r.ips; return r;
  }
  const filasF = r => [['Días trabajados', r.dt], ['IPS de esos días', -r.ips], r.vac && ['Vacaciones sin tomar', r.vac], r.prop && ['Vacaciones proporcionales', r.prop], ['Aguinaldo proporcional', r.ag]];
  const notaF = 'El aguinaldo se cuenta desde el 1 de enero. El IPS se resta solo de los días trabajados: tu liquidación puede descontarlo también en otros rubros. Para sueldos variables usá el promedio de los últimos seis meses.';

  T({
    id: 'despido', prioridad: 7, titulo: 'Calculadora de despido en Paraguay', tituloCorto: 'Despido injustificado', corto: 'Indemnización, preaviso y liquidación final.',
    desc: 'Calculá lo que te corresponde si te despiden sin causa: indemnización por antigüedad, preaviso, vacaciones y aguinaldo proporcional.',
    fuentes: [F.codigo], ayuda: `La indemnización es de 15 jornales por año trabajado, y la fracción mayor a seis meses cuenta como un año. El preaviso va de 30 a 90 días según la antigüedad y se paga si no te avisaron a tiempo. Con 10 años o más tenés estabilidad y la indemnización es doble. ${notaF}`,
    campos: [sal(), ...FECHAS, siNo('av', '¿Te dieron el preaviso completo?'), ...RESTO],
    calcular(v) {
      if (falta(v)) return falta(v); const e = antig(v); if (!e) return MAL;
      const j = v.sal / 30, est = e.anios >= 10, k = aniosIndem(e.anios), ind = j * 15 * k * (est ? 2 : 1), dp = diasPreaviso(e.anios), pre = v.av === 'si' ? 0 : j * dp, r = finiquito(v, e, true), t = ind + pre + r.total;
      return salida('Total a cobrar', t, [[`Indemnización (${k} ${k === 1 ? 'año' : 'años'}${est ? ', doble' : ''})`, ind], [`Preaviso (${dp} días)`, pre], ...filasF(r)],
        [`Te corresponden cerca de <strong>${$f(t)}</strong>, con ${n(e.anios, 1)} años de antigüedad.`, est ? 'Con más de 10 años tenés estabilidad: solo te pueden despedir por una causa que se pruebe antes. Consultá con un abogado antes de firmar.' : e.anios > 9.5 ? 'Te despidieron a menos de seis meses de la estabilidad: la ley lo considera un abuso. Consultá antes de firmar.' : k ? '' : 'Con seis meses o menos no hay indemnización por antigüedad.'],
        { barra: [['Indemnización', ind, COR.a], ['Preaviso', pre, COR.b], ['Liquidación final', r.total, COR.c]] });
    },
    claves: [/despid|despedir|indemniz|me echaron/], desdeTexto: conSal
  });

  T({
    id: 'renuncia', prioridad: 13, titulo: 'Liquidación por renuncia', corto: 'Lo que te deben cuando te vas vos.',
    desc: 'Si renunciás no hay indemnización, pero te tienen que pagar los días trabajados, las vacaciones ganadas y el aguinaldo proporcional.',
    fuentes: [F.codigo], ayuda: `Quien renuncia también tiene que avisar con anticipación. Si no lo hace, debe a la empresa la mitad del salario del plazo de preaviso. Las vacaciones del año que no completaste no se pagan en una renuncia. ${notaF}`,
    campos: [sal(), ...FECHAS, siNo('av', '¿Avisaste con el plazo completo?', 'si'), ...RESTO],
    calcular(v) {
      if (falta(v)) return falta(v); const e = antig(v); if (!e) return MAL;
      const r = finiquito(v, e, false), dp = diasPreaviso(e.anios), m = v.av === 'si' ? 0 : v.sal / 30 * dp / 2, t = r.total - m;
      return salida(t >= 0 ? 'Liquidación final' : 'Quedás debiendo', Math.abs(t), [...filasF(r), m && [`Preaviso que no diste (mitad de ${dp} días)`, -m]], [`${t >= 0 ? 'Te tienen que pagar cerca de' : 'El preaviso supera lo que te deben en'} <strong>${$f(Math.abs(t))}</strong>.`, `Con tu antigüedad el preaviso es de ${dp} días.`, e.anios >= 10 ? 'Con 10 años o más, renunciar sin causa puede obligarte a pagar una indemnización a la empresa. Consultá antes.' : '']);
    },
    claves: [/renunci|liquidacion final|finiquito/], desdeTexto: conSal
  });

  T({
    id: 'preaviso', prioridad: 17, titulo: 'Cuántos días de preaviso corresponden', tituloCorto: 'Preaviso', corto: 'De 30 a 90 días según la antigüedad.',
    desc: 'Mirá cuántos días de preaviso te tienen que dar o tenés que dar, hasta qué fecha llega y cuánto vale si no se cumple.',
    fuentes: [F.codigo], ayuda: 'Hasta un año, 30 días. De uno a cinco, 45. De cinco a diez, 60. Más de diez, 90. Si no avisa la empresa, paga ese salario entero. Si no avisa el trabajador, paga la mitad.',
    campos: [sal(), num('a', 'Años de antigüedad', 3, 'años'), dt('f', 'Fecha del aviso', '2027-01-15'), op('q', '¿Quién termina el contrato?', 'e', [['e', 'La empresa'], ['t', 'El trabajador']])],
    calcular(v) {
      if (falta(v)) return falta(v); const f = parse(v.f); if (!f) return error('Elegí la fecha del aviso.');
      const d = diasPreaviso(pos(v.a)), x = v.sal / 30 * d;
      return salida('Preaviso', d, [['Termina el', fecha(mas(f, d)), 'texto'], ['Si no avisa la empresa, paga', x], ['Si no avisa el trabajador, paga', x / 2]], v.q === 'e' ? `Te tienen que avisar con <strong>${d} días</strong> o pagarte ${$f(x)}.` : `Tenés que avisar con <strong>${d} días</strong>. Si te vas antes, te pueden descontar ${$f(x / 2)}.`, { f: 'num', u: 'días' });
    },
    claves: [/preaviso|aviso previo/], desdeTexto: h => ({ sal: primero(h), a: h.anios })
  });

  T({
    id: 'estabilidad-laboral', prioridad: 28, titulo: 'Estabilidad laboral a los 10 años', corto: 'Cuándo la alcanzás y qué cambia.',
    desc: 'Calculá la fecha en que cumplís 10 años en la empresa y cuánto cambia tu indemnización a partir de ese día.',
    fuentes: [F.codigo], ayuda: 'A los 10 años de trabajo continuo con el mismo empleador se logra la estabilidad. Desde ahí el despido necesita una causa probada, y si no te reincorporan la indemnización es doble. Un despido en los seis meses anteriores se considera un abuso.',
    campos: [sal(), dt('ini', 'Fecha de ingreso', '2018-05-02')],
    calcular(v) {
      if (falta(v)) return falta(v); const a = parse(v.ini); if (!a) return error('Elegí la fecha de ingreso.');
      const f = new Date(a.getFullYear() + 10, a.getMonth(), a.getDate()), p = new Date(f.getFullYear(), f.getMonth() - 6, f.getDate()), h = new Date(), j = v.sal / 30, k = dias(h, f);
      return salida(k > 0 ? 'La alcanzás el' : 'La tenés desde el', fecha(f), [['Período protegido desde', fecha(p), 'texto'], ['Indemnización a los 10 años, común', $f(j * 150), 'texto'], ['Indemnización con estabilidad', $f(j * 300), 'texto']], k > 0 ? `Te faltan <strong>${n(k)} días</strong>.` : 'Ya tenés estabilidad: no te pueden despedir sin probar antes una causa.', { f: 'texto' });
    },
    claves: [/estabilidad|diez anos.*(empresa|trabajo)/], desdeTexto: conSal
  });

  T({
    id: 'periodo-de-prueba', prioridad: 33, titulo: 'Período de prueba: hasta cuándo dura', tituloCorto: 'Período de prueba', corto: '30 o 60 días según el trabajo.',
    desc: 'Poné tu fecha de ingreso y el tipo de trabajo y mirá qué día termina tu período de prueba.',
    fuentes: [F.codigo], ayuda: 'Son 30 días para trabajo no calificado y doméstico, y 60 para trabajo calificado o aprendices. En trabajos técnicos muy especializados se puede acordar otro plazo.',
    campos: [dt('ini', 'Fecha de ingreso', '2027-01-04'), op('t', 'Tipo de trabajo', '60', [['30', 'No calificado o doméstico'], ['60', 'Calificado']]), sal(D.sm)],
    calcular(v) {
      const a = parse(v.ini); if (!a) return error('Elegí la fecha.'); const f = mas(a, +v.t - 1);
      return salida('Último día de prueba', fecha(f), [['Duración', +v.t, 'num', 'días'], ['Sueldo líquido por mes', $f(pos(v.sal) * (1 - IPS)), 'texto']], `Hasta el <strong>${fecha(f)}</strong> cualquiera de los dos puede cortar sin preaviso ni indemnización. El sueldo y el IPS corren desde el primer día.`, { f: 'texto' });
    },
    claves: [/periodo de prueba|a prueba/]
  });

  /* ---------- Jornada ---------- */
  T({
    id: 'horas-extra', prioridad: 10, titulo: 'Calculadora de horas extra', corto: '50 % más de día y 100 % más de noche.',
    desc: 'Calculá cuánto te tienen que pagar por horas extra de día, de noche y en feriados o domingos.',
    fuentes: [F.codigo, F.sm], ayuda: 'De día se pagan con 50 % más. De noche, con 100 % más sobre la hora nocturna, que ya vale 30 % más. En feriado o descanso, con 100 % más. No se pueden hacer más de tres horas extra por día ni pasar de 57 horas por semana.',
    campos: [sal(), num('d', 'Horas extra de día', 10, 'horas'), num('n', 'Horas extra de noche', 0, 'horas'), num('f', 'Horas en feriado o descanso', 0, 'horas')],
    calcular(v) {
      if (falta(v)) return falta(v);
      const h = v.sal / 240, hn = v.sal * 1.3 / 210, a = pos(v.d) * h * 1.5, b = pos(v.n) * hn * 2, c = pos(v.f) * h * 2, t = a + b + c;
      return salida('Horas extra', t, [['Valor de tu hora', h], ['Hora extra de día', h * 1.5], ['Hora extra de noche', hn * 2], ['Hora en feriado', h * 2], ['Líquido, sin el 9 % del IPS', t * (1 - IPS)]], `Te corresponden <strong>${$f(t)}</strong> brutos. También suman para el aguinaldo.`, t > 0 ? { barra: [['De día', a, COR.c], ['De noche', b, COR.d], ['Feriados', c, COR.b]] } : {});
    },
    claves: [/horas? extras?/], desdeTexto: conSal
  });

  T({
    id: 'feriado-trabajado', prioridad: 22, titulo: 'Feriado o domingo trabajado', corto: 'Cuánto se cobra por trabajar un feriado.',
    desc: 'Mirá cuánto te tienen que sumar por trabajar un feriado o tu día de descanso, si cobrás por mes o por día.',
    fuentes: [F.codigo, F.feriados], ayuda: 'Las horas trabajadas en feriado se pagan con 100 % de recargo sobre la hora común. Quien cobra por mes ya tiene el feriado dentro del sueldo, así que acá se muestra lo que se agrega si lo trabaja.',
    campos: [op('t', '¿Cómo cobrás?', 'm', [['m', 'Por mes'], ['j', 'Por jornal']]), din('x', 'Sueldo o jornal', 4000000), num('d', 'Días trabajados', 1, 'días')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí tu sueldo o jornal.');
      const j = v.t === 'm' ? v.x / 30 : v.x, x = j * 2 * pos(v.d);
      return salida('Pago por esos días', x, [['Tu día común', j], ['Recargo de 100 %', j], ['Líquido, sin IPS', x * (1 - IPS)]], `Por ${n(pos(v.d))} ${v.d === 1 ? 'día' : 'días'} te corresponden <strong>${$f(x)}</strong>${v.t === 'm' ? ' además de tu sueldo del mes' : ''}.`);
    },
    claves: [/(feriado|descanso|domingo) trabajad|trabaj.*(feriado|domingo)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 23, titulo: 'Sueldo por trabajo nocturno', corto: '30 % más entre las 20 y las 6.',
    desc: 'Calculá cuánto suma tu sueldo por las horas que trabajás entre las 20 y las 6 de la mañana.',
    fuentes: [F.codigo, F.sm], ayuda: 'El trabajo de noche se paga con 30 % más. La jornada nocturna es de 7 horas y la mixta, de 7 horas y media. Un mes completo de noche son 26 turnos de 7 horas: si hacés menos, el recargo es proporcional.',
    campos: [sal(), num('h', 'Horas de noche por turno', 7, 'horas'), num('d', 'Turnos de noche por mes', 26, 'turnos')],
    calcular(v) {
      if (falta(v)) return falta(v); const h = v.sal * 1.3 / 210, k = Math.min(10, pos(v.h)) * pos(v.d), x = v.sal * 0.3 * Math.min(1, k / 182);
      return salida('Recargo del mes', x, [['Valor de tu hora de noche', h], ['Horas de noche', k, 'num'], ['Sueldo con el recargo', v.sal + x], ['Mínimo para turno de noche completo', D.sm * 1.3]], `Te corresponden <strong>${$f(x)}</strong> más por mes, antes del IPS.`);
    },
    claves: [/nocturn|turno noche|de noche/], desdeTexto: conSal
  });

  const JOR = { d: ['Diurna', 8, 48], n: ['Nocturna', 7, 42], m: ['Mixta', 7.5, 45], i: ['Insalubre, o menores de 16 a 18 años', 6, 36] };
  T({
    id: 'jornada-maxima', prioridad: 32, titulo: 'Cuántas horas podés trabajar por ley', tituloCorto: 'Jornada máxima legal', corto: 'Límite por día y por semana.',
    desc: 'Compará tu horario con la jornada máxima legal en Paraguay y mirá cuántas horas por semana son extra.',
    fuentes: [F.codigo], ayuda: 'De día, 8 horas por día o 48 por semana. De noche, 7 y 42. Mixta, 7 horas y media y 45. En tareas insalubres, 6 y 36. Con las extra no se puede pasar de 57 horas por semana.',
    campos: [op('t', 'Tu jornada', 'd', Object.entries(JOR).map(([k, x]) => [k, x[0]])), num('h', 'Horas que trabajás por semana', 54, 'horas'), sal()],
    calcular(v) {
      const J = JOR[v.t], e = pos(v.h - J[2]), h = pos(v.sal) / 30 / J[1], x = e * h * (v.t === 'n' ? 1.3 * 2 : 1.5) * 52 / 12;
      return salida('Horas extra por semana', e, [['Máximo por día', J[1], 'num', 'horas'], ['Máximo por semana', J[2], 'num', 'horas'], ['Valor por mes de esas extra', x]], [e ? `Trabajás <strong>${n(e)} horas</strong> por encima de la jornada: te las tienen que pagar como extra.` : 'Tu horario está dentro del límite.', v.h > 57 ? 'Además pasás las 57 horas, que es el máximo aun con extras.' : ''], { f: 'num', u: 'horas' });
    },
    claves: [/jornada|horas (por|a la) semana|horario legal/]
  });

  T({
    id: 'tiempo-parcial', prioridad: 27, titulo: 'Sueldo a tiempo parcial', corto: 'De 16 a 32 horas por semana.',
    desc: 'Calculá el sueldo mínimo de un trabajo de medio tiempo según las horas por semana, de día o de noche.',
    fuentes: [{ t: 'ABC Color: valores del salario mínimo', url: F.sm.url }], ayuda: `La Ley 6339/19 permite contratos de 16 a 32 horas por semana. La hora mínima es de ${$f(D.parcial.dia)} de día y ${$f(D.parcial.noche)} de noche, más que la de jornada completa. La cuenta mensual usa 52 semanas divididas en 12 meses.`,
    campos: [num('h', 'Horas por semana', 24, 'horas'), op('n', 'Horario', 'd', [['d', 'De día'], ['n', 'De noche']])],
    calcular(v) {
      if (!(v.h > 0)) return error('Poné tus horas.'); const u = v.n === 'n' ? D.parcial.noche : D.parcial.dia, x = u * v.h * 52 / 12;
      return salida('Mínimo por mes', x, [['Valor de la hora', u], ['IPS (9 %)', -x * IPS], ['Líquido', x * (1 - IPS)]], [`Por ${n(v.h)} horas semanales te corresponden al menos <strong>${$f(x)}</strong> por mes.`, v.h < 16 || v.h > 32 ? 'El contrato a tiempo parcial va de 16 a 32 horas por semana: fuera de ese rango rigen las reglas comunes.' : '']);
    },
    claves: [/tiempo parcial|medio tiempo|part time|media jornada/]
  });

  T({
    id: 'sueldo-en-microempresa', prioridad: 34, titulo: 'Sueldo mínimo en una microempresa', corto: 'Desde el 80 % del mínimo, con condiciones.',
    desc: 'Mirá cuál es el sueldo más bajo que puede pagar una microempresa con cédula MIPYMES y por cuánto tiempo.',
    fuentes: [F_MIC, F.decreto], ayuda: 'Las microempresas pueden pagar desde el 80 % del salario mínimo durante un máximo de 36 meses desde que obtuvieron la cédula MIPYMES. Solo vale para contratos nuevos y no alcanza a quien ganó el mínimo en los 12 meses anteriores. Las pequeñas empresas no tienen ese beneficio.',
    campos: [siNo('c', '¿Es microempresa con cédula MIPYMES?', 'si'), num('m', 'Meses desde que tiene la cédula', 10, 'meses'), siNo('g', '¿Ganaste el mínimo en los últimos 12 meses?')],
    calcular(v) {
      const ok = v.c === 'si' && v.m < 36 && v.g === 'no', x = D.sm * (ok ? 0.8 : 1);
      return salida('Sueldo mínimo que te corresponde', x, [['IPS (9 %)', -x * IPS], ['Líquido', x * (1 - IPS)], ok && ['Meses que quedan del beneficio', 36 - pos(v.m), 'num'], ['Diferencia con el mínimo', D.sm - x]], ok ? `La empresa puede pagarte desde <strong>${$f(x)}</strong>. Pasados los 36 meses tiene que pagar el mínimo completo.` : `Te corresponde el mínimo completo: <strong>${$f(x)}</strong>.`);
    },
    claves: [/microempresa|mipyme|80 ?% del (salario|minimo)/]
  });

  /* ---------- Vacaciones, familia y licencias ---------- */
  T({
    id: 'vacaciones', prioridad: 11, titulo: 'Vacaciones: días y pago', corto: '12, 18 o 30 días según tu antigüedad.',
    desc: 'Calculá cuántos días de vacaciones te tocan, hasta qué fecha y cuánto cobrás por ellas antes de salir.',
    fuentes: [F.codigo], ayuda: 'Hasta 5 años de antigüedad son 12 días corridos. De más de 5 a 10, 18 días. Con más de 10, 30 días. Se pagan antes de salir. La empresa tiene que darlas dentro de los seis meses de haberlas ganado y avisarte con 15 días.',
    campos: [sal(), num('a', 'Años de antigüedad', 3, 'años'), dt('i', 'Primer día de vacaciones', '2027-01-18')],
    calcular(v) {
      if (falta(v)) return falta(v); const i = parse(v.i), d = diasVacaciones(pos(v.a)), x = v.sal / 30 * d; if (!i) return error('Elegí el primer día.');
      if (v.a < 1) return error('Las vacaciones se ganan al cumplir un año de trabajo.');
      return salida('Días de vacaciones', d, [['Pago por esos días', x], ['Líquido, sin IPS', x * (1 - IPS)], ['Último día', fecha(mas(i, d - 1)), 'texto'], ['Volvés el', fecha(mas(i, d)), 'texto']], `Te tocan <strong>${d} días corridos</strong> y te pagan ${$f(x)} por adelantado. Es parte de tu sueldo, no un extra.`, { f: 'num', u: 'días' });
    },
    claves: [/vacacion/], desdeTexto: h => ({ sal: primero(h), a: h.anios })
  });

  T({
    id: 'vacaciones-no-gozadas', prioridad: 24, titulo: 'Vacaciones no gozadas', corto: 'Cuánto se paga y cuándo es doble.',
    desc: 'Si no te dieron las vacaciones a tiempo o te fuiste sin tomarlas, calculá cuánto te tienen que pagar.',
    fuentes: [F.codigo], ayuda: 'Las vacaciones ganadas y no tomadas se pagan al terminar el contrato con el sueldo actual. Si ya pasaron los seis meses que tenía la empresa para darlas, se pagan dobles. Podés juntarlas hasta dos años si lo pediste vos.',
    campos: [sal(), num('d', 'Días sin tomar', 12, 'días'), siNo('v', '¿Pasaron más de seis meses desde que las ganaste?', 'si')],
    calcular(v) {
      if (falta(v)) return falta(v); const x = v.sal / 30 * pos(v.d), k = v.v === 'si' ? 2 : 1;
      return salida('Te corresponde', x * k, [['Valor de un día', v.sal / 30], ['Pago simple', x], k > 1 && ['Pago doble por el atraso', x]], `Por ${n(pos(v.d))} días te tienen que pagar <strong>${$f(x * k)}</strong>${k > 1 ? ', el doble, porque venció el plazo' : ''}.`);
    },
    claves: [/vacaciones (no|sin|vencid|atrasad)/], desdeTexto: h => ({ sal: primero(h), d: h.dias })
  });

  T({
    id: 'bonificacion-familiar', prioridad: 14, titulo: 'Bonificación familiar por hijos', corto: '5 % del salario mínimo por cada hijo.',
    desc: 'Calculá cuánto te tiene que pagar tu empleador por cada hijo y si tu sueldo te deja cobrarla.',
    fuentes: [F_BON, F.decreto], ayuda: `Son ${$f(D.sm * 0.05)} por mes por cada hijo menor de 17 años, o de cualquier edad si tiene una discapacidad total. La paga el empleador y no lleva IPS. Se pierde si ganás más de dos salarios mínimos (${$f(D.sm * 2)}). Si los dos padres trabajan, la cobra uno solo.`,
    campos: [sal(3500000), num('h', 'Hijos menores de 17 años', 2, 'hijos'), num('i', 'Hijos con discapacidad total, de cualquier edad', 0, 'hijos')],
    calcular(v) {
      if (falta(v)) return falta(v); const k = entero(v.h) + entero(v.i), x = v.sal > D.sm * 2 ? 0 : k * D.sm * 0.05;
      return salida('Bonificación por mes', x, [['Por cada hijo', D.sm * 0.05], ['Hijos', k, 'num'], ['En el año', x * 12], ['Tope de sueldo para cobrarla', D.sm * 2]], v.sal > D.sm * 2 ? `Con ${$f(v.sal)} pasás los dos salarios mínimos y no corresponde.` : `Te tienen que pagar <strong>${$f(x)}</strong> más por mes. Presentá las partidas de nacimiento a tu empleador.`);
    },
    claves: [/bonificacion|asignacion familiar|por hijo/], desdeTexto: conSal
  });

  T({
    id: 'licencia-maternidad', prioridad: 20, titulo: 'Licencia por maternidad', corto: '18 semanas pagadas por el IPS.',
    desc: 'Con la fecha probable de parto, mirá desde cuándo y hasta cuándo va la licencia y cuánto paga el IPS.',
    fuentes: [F_MAT, F.ips], ayuda: 'Son 18 semanas con el 100 % del sueldo a cargo del IPS, y se puede empezar hasta dos semanas antes del parto. Son 24 semanas si el bebé nace antes de la semana 35, pesa menos de 2 kilos o necesita incubadora. Por embarazo múltiple se suma un mes por cada hijo desde el segundo. Hacen falta al menos cuatro meses de aporte.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-20'), sal(), num('s', 'Semanas que tomás antes del parto', 2, 'semanas'), op('c', 'Caso', '18', [['18', 'Embarazo común'], ['24', 'Prematuro o con cuidados especiales']]), num('b', 'Cantidad de bebés', 1, 'bebés')],
    calcular(v) {
      if (falta(v)) return falta(v); const p = parse(v.p); if (!p) return error('Elegí la fecha probable de parto.');
      const i = mas(p, -7 * Math.min(2, pos(v.s))), d = +v.c * 7 + 30 * pos(Math.min(6, entero(v.b)) - 1), f = mas(i, d - 1);
      return salida('Subsidio del IPS', v.sal / 30 * d, [['Empieza', fecha(i), 'texto'], ['Termina', fecha(f), 'texto'], ['Días de licencia', d, 'num'], ['Por mes', v.sal]], [`Vas a cobrar cerca de <strong>${$f(v.sal / 30 * d)}</strong> en toda la licencia, que termina el ${fecha(f)}.`, 'Desde que avisás el embarazo hasta que el bebé cumple un año no te pueden despedir.']);
    },
    claves: [/matern|embaraz/], desdeTexto: conSal
  });

  T({
    id: 'licencia-paternidad', prioridad: 25, titulo: 'Licencia por paternidad', corto: 'Dos semanas con sueldo.',
    desc: 'Mirá hasta qué día podés estar con tu bebé y cuánto valen esos 14 días pagados.',
    fuentes: [F_MAT], ayuda: 'La Ley 5508/15 da al padre 14 días corridos con goce de sueldo desde el nacimiento. No se puede renunciar a ella.',
    campos: [dt('n', 'Fecha de nacimiento', '2027-02-10'), sal()],
    calcular(v) { const a = parse(v.n); if (!a) return error('Elegí la fecha.'); if (falta(v)) return falta(v); return salida('Volvés a trabajar el', fecha(mas(a, 14)), [['Último día de licencia', fecha(mas(a, 13)), 'texto'], ['Sueldo de esos 14 días', $f(v.sal / 30 * 14), 'texto']], `Tenés del ${fecha(a)} al <strong>${fecha(mas(a, 13))}</strong> con sueldo completo.`, { f: 'texto' }); },
    claves: [/patern/], desdeTexto: conSal
  });

  T({
    id: 'reposo-ips', prioridad: 15, titulo: 'Reposo por enfermedad: cuánto paga el IPS', tituloCorto: 'Reposo por enfermedad', corto: 'La mitad del sueldo promedio.',
    desc: 'Calculá el subsidio del IPS cuando el médico te da reposo y cuánto sueldo dejás de cobrar.',
    fuentes: [F.ips], ayuda: 'En enfermedad común el IPS paga 50 % del promedio de tus últimos cuatro meses cuando el reposo pasa de tres días, y hasta 52 semanas. En accidente de trabajo o enfermedad profesional paga 75 %. La empresa no está obligada a completar el resto, salvo que lo diga tu contrato.',
    campos: [din('sal', 'Sueldo promedio de los últimos 4 meses', 4000000), num('d', 'Días de reposo', 15, 'días'), op('t', 'Motivo', '50', [['50', 'Enfermedad común'], ['75', 'Accidente de trabajo']])],
    calcular(v) {
      if (falta(v)) return falta(v); const d = Math.min(364, pos(v.d)); if (d <= 3 && v.t === '50') return salida('Subsidio', 0, [], 'El IPS paga recién cuando el reposo pasa de tres días.');
      const s = v.sal / 30 * d, x = s * v.t / 100;
      return salida('Subsidio del IPS', x, [['Sueldo de esos días', s], ['Dejás de cobrar', x - s], ['Subsidio por día', x / d]], `Por ${n(d)} días el IPS te paga cerca de <strong>${$f(x)}</strong>. Lo que cobres del IPS no suma para el aguinaldo.`);
    },
    claves: [/reposo|enferm|accidente de trabajo|subsidio.*ips/], desdeTexto: h => ({ sal: primero(h), d: h.dias })
  });

  /* ---------- Casa particular, empresa y otros ---------- */
  T({
    id: 'trabajo-domestico', prioridad: 18, titulo: 'Sueldo de empleada doméstica con IPS', tituloCorto: 'Trabajo doméstico', corto: 'Mínimo, IPS y costo para el hogar.',
    desc: 'Calculá cuánto cobra una trabajadora doméstica, cuánto se aporta al IPS y cuánto cuesta por mes con el aguinaldo.',
    fuentes: [F_DOM, F.decreto], ayuda: 'Desde la Ley 6338/19 el trabajo doméstico cobra el salario mínimo completo, igual que cualquier trabajo. El IPS es de 9 % a cargo de la trabajadora y 16,5 % a cargo del hogar. Si trabaja menos de la jornada completa, el sueldo es proporcional.',
    campos: [sal(D.sm, 'Bruto. El mínimo es para jornada completa.'), num('h', 'Hijos por los que cobra bonificación', 0, 'hijos')],
    calcular(v) {
      if (falta(v)) return falta(v); const b = v.sal > D.sm * 2 ? 0 : entero(v.h) * D.sm * 0.05, c = v.sal * (1 + PAT) + b, t = c + v.sal / 12;
      return salida('Costo por mes para el hogar', t, [['Cobra en la mano', v.sal * (1 - IPS) + b], ['IPS total a pagar (25,5 %)', v.sal * (IPS + PAT)], ['Aguinaldo, parte del mes', v.sal / 12]], [`Cuesta <strong>${$f(t)}</strong> por mes, con la parte del aguinaldo.`, v.sal < D.sm ? `Está por debajo del mínimo de jornada completa (${$f(D.sm)}): solo es válido si trabaja menos horas.` : '']);
    },
    claves: [/domestic|empleada|ninera|limpiadora/], desdeTexto: conSal
  });

  T({
    id: 'costo-empleado', cat: 'negocios', prioridad: 12, titulo: 'Cuánto cuesta un empleado en Paraguay', tituloCorto: 'Costo de un empleado', corto: 'Sueldo, IPS, aguinaldo y vacaciones.',
    desc: 'Calculá el costo real de contratar a alguien: sueldo, 16,5 % de IPS, aguinaldo, vacaciones y una reserva por si hay despido.',
    fuentes: [F.ips, F.codigo], ayuda: 'El aguinaldo suma una doceava parte del sueldo. Las vacaciones no son un gasto aparte, pero esos días pagás sin que trabaje. La reserva por despido es de 15 jornales por año más el preaviso repartido.',
    campos: [sal(D.sm), num('a', 'Años de antigüedad', 2, 'años'), num('h', 'Hijos con bonificación', 0, 'hijos'), siNo('r', '¿Sumás una reserva por despido?', 'si')],
    calcular(v) {
      if (falta(v)) return falta(v); const i = v.sal * PAT, ag = v.sal / 12, b = v.sal > D.sm * 2 ? 0 : entero(v.h) * D.sm * 0.05, r = v.r === 'si' ? v.sal / 30 * 15 / 12 + v.sal / 30 * diasPreaviso(pos(v.a)) / Math.max(12, pos(v.a) * 12) : 0, t = v.sal + i + ag + b + r;
      return salida('Costo por mes', t, [['Sueldo', v.sal], ['IPS patronal (16,5 %)', i], ['Aguinaldo', ag], b && ['Bonificación familiar', b], r && ['Reserva por despido', r], ['Cuesta sobre el sueldo', (t / v.sal - 1) * 100, 'pct'], ['Días de vacaciones por año', diasVacaciones(pos(v.a)), 'num']], `Un sueldo de ${$f(v.sal)} te cuesta <strong>${$f(t)}</strong> por mes. El empleado recibe ${$f(v.sal * (1 - IPS))}.`, { barra: [['Sueldo', v.sal, COR.a], ['IPS', i, COR.b], ['Aguinaldo', ag, COR.c], ['Otros', b + r, COR.d]] });
    },
    claves: [/costo.*emplead|contratar|cuanto (cuesta|sale).*(emplead|trabajador)/], desdeTexto: conSal
  });

  T({
    id: 'embargo-por-alimentos', prioridad: 29, titulo: 'Descuento por prestación alimentaria', corto: 'Hasta la mitad del sueldo.',
    desc: 'Mirá cuánto te descuentan del sueldo por la cuota de alimentos y si el monto pasa el límite de la mitad.',
    fuentes: [{ t: 'ABC Color: cuánto debe recibir un niño', url: 'https://www.abc.com.py/nacionales/2021/10/01/prestacion-alimenticia-cuanto-deben-recibir-los-ninos/' }], ayuda: 'La ley no fija un porcentaje: lo decide el juez según lo que necesita el niño y lo que gana quien paga. El descuento del sueldo por alimentos puede llegar hasta 50 %.',
    campos: [sal(), op('t', '¿Cómo se fijó?', 'p', [['p', 'Porcentaje'], ['m', 'Monto fijo'], ['j', 'Jornales mínimos']]), num('x', 'Porcentaje, monto o cantidad de jornales', 25)],
    calcular(v) {
      if (falta(v)) return falta(v); const x = v.t === 'p' ? v.sal * pos(v.x) / 100 : v.t === 'm' ? pos(v.x) : pos(v.x) * D.jornal, t = v.sal / 2, k = Math.min(x, t);
      return salida('Descuento por mes', k, [['Cuota fijada', x], ['Límite (50 % del sueldo)', t], ['Te queda, sin IPS', v.sal * (1 - IPS) - k], ['En el año', k * 12]], x > t ? `La cuota pasa la mitad del sueldo: por esta vía te pueden descontar hasta <strong>${$f(t)}</strong>.` : `Se descuentan <strong>${$f(k)}</strong> por mes, el ${n(k / v.sal * 100, 1)} % de tu sueldo.`);
    },
    claves: [/aliment|manutencion|embarg|cuota.*hijo/], desdeTexto: h => ({ sal: primero(h), x: h.pct })
  });

  T({
    id: 'pago-en-especie', prioridad: 36, titulo: 'Sueldo pagado en parte con comida o vivienda', tituloCorto: 'Pago en especie', corto: 'Como máximo, el 30 %.',
    desc: 'Si te pagan una parte con comida, vivienda o productos, mirá cuánto te tienen que dar en dinero.',
    fuentes: [F.codigo], ayuda: 'El Código del Trabajo deja pagar en especie hasta 30 % del salario, con cosas útiles para vos y tu familia y a un precio justo. El resto va en dinero.',
    campos: [sal(D.sm), din('e', 'Valor de la comida, vivienda o productos', 600000)],
    calcular(v) { if (falta(v)) return falta(v); const m = v.sal * 0.3, e = Math.min(pos(v.e), m); return salida('Te tienen que pagar en dinero', v.sal - e - v.sal * IPS, [['Máximo en especie (30 %)', m], ['En especie que se puede descontar', e], ['IPS (9 %)', -v.sal * IPS]], pos(v.e) > m ? `Lo que te dan pasa el 30 %. Solo pueden contar ${$f(m)}: en dinero te corresponden al menos <strong>${$f(v.sal - m - v.sal * IPS)}</strong>.` : `Está dentro del límite. En dinero te corresponden <strong>${$f(v.sal - e - v.sal * IPS)}</strong>.`); },
    claves: [/especie|pago.*(comida|vivienda|vales)/], desdeTexto: conSal
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 21, titulo: 'Tu sueldo contra la inflación', corto: 'Si tu aumento le ganó a los precios.',
    desc: 'Compará tu sueldo de antes con el de ahora y con la suba de precios y del salario mínimo.',
    fuentes: [F.ipc, F.decreto], ayuda: `La inflación viene con el dato de noviembre de 2026: ${n(D.inflacion)} % en 12 meses. El mínimo subió ${n((D.sm / D.smViejo - 1) * 100, 1)} % en julio de 2026. Cambiá la inflación si comparás otro período.`,
    campos: [din('a', 'Sueldo de antes', 4000000), din('b', 'Sueldo de ahora', 4150000), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) {
      if (!(v.a > 0 && v.b > 0)) return error('Completá los dos sueldos.'); const s = (v.b / v.a - 1) * 100, r = (v.b / v.a / (1 + (v.i || 0) / 100) - 1) * 100, e = v.a * (1 + (v.i || 0) / 100);
      return salida('Cambio real de tu sueldo', r, [['Aumento que recibiste', s, 'pct'], ['Para empatar deberías ganar', e], ['Diferencia por mes', v.b - e], ['Suba del salario mínimo en julio', (D.sm / D.smViejo - 1) * 100, 'pct']], r >= 0 ? `Tu sueldo compra <strong>${n(r, 1)} % más</strong> que antes.` : `Tu sueldo compra <strong>${n(-r, 1)} % menos</strong> que antes.`, { f: 'pct' });
    },
    claves: [/aumento.*(sueldo|salario)|sueldo.*inflacion|poder de compra/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'dos-ofertas', prioridad: 31, titulo: 'Comparar dos ofertas de trabajo', corto: 'Con IPS o sin IPS, y con el viaje incluido.',
    desc: 'Compará un trabajo formal con IPS y uno sin aportes: lo que cobrás, el aguinaldo, el viaje y lo que perdés si no estás asegurado.',
    fuentes: [F.ips, F.codigo], ayuda: 'En el trabajo formal suma el aguinaldo y lo que la empresa aporta por vos al IPS. En el informal solo cuenta lo que te pagan. Trabajar sin IPS no te quita derechos: podés reclamarlos igual.',
    campos: [din('a', 'Oferta con IPS, sueldo bruto', 3500000), din('va', 'Gasto en viajes por mes', 300000), din('b', 'Oferta sin IPS, por mes', 3800000), din('vb', 'Gasto en viajes por mes', 150000)],
    calcular(v) {
      if (!(v.a > 0 && v.b > 0)) return error('Completá las dos ofertas.'); const a = (v.a * (1 - IPS) - pos(v.va)) * 12 + v.a, b = (v.b - pos(v.vb)) * 12, ap = v.a * (IPS + PAT) * 12, d = a - b;
      return salida(d >= 0 ? 'Con IPS te queda más' : 'Sin IPS te queda más', Math.abs(d), [['Con IPS, en el año', a], ['Sin IPS, en el año', b], ['Aportes al IPS a tu nombre, en el año', ap]], [`En dinero, la oferta ${d >= 0 ? 'con' : 'sin'} IPS deja <strong>${$f(Math.abs(d))}</strong> más por año.`, `Con IPS además tenés médico, reposo pago y ${$f(ap)} de aportes para tu jubilación.`]);
    },
    claves: [/(dos|comparar) (ofertas|trabajos)|en negro|sin ips/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
})();
