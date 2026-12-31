/* Costa Rica: salario y trabajo */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, franjas, OBRERO, PATRONO, neto, brutoDe, cesantia, preaviso, parse, mas, dias, fecha, mesesEntre, error, salida, R, din, pct, dt, num, op, siNo, sal, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const falta = v => !(v.sal > 0) && error('Escribí tu salario.');
  const hijos = () => num('h', 'Hijos por los que aplicás crédito', 0, 'hijos', 'Solo uno de los padres puede aplicarlo por cada hijo.'), cony = () => siNo('c', '¿Aplicás el crédito por cónyuge?');
  const ayudaRenta = `Las cuotas del trabajador suman ${n(OBRERO)}% del salario bruto. La renta de 2027 se cobra por tramos y solo sobre lo que pasa de ${$f(923000)}: 10% hasta ${$f(1354000)}, 15% hasta ${$f(2377000)}, 20% hasta ${$f(4753000)} y 25% en adelante. Las cuotas de la Caja no se restan antes de calcular el impuesto.`;

  T({
    id: 'salario-neto', prioridad: 9, titulo: 'Calculadora de salario neto', corto: 'De bruto a neto, con Caja y renta 2027.',
    desc: 'Poné tu salario bruto y mirá cuánto te rebajan de Caja, Banco Popular e impuesto de renta, y cuánto te depositan.',
    fuentes: [F.cargas, F.renta], ayuda: ayudaRenta,
    campos: [sal(), hijos(), cony(), din('o', 'Otros rebajos del mes', 0, 'Asociación solidarista, préstamos, embargo…')],
    calcular(v) {
      if (falta(v)) return falta(v); const r = neto(v.sal, entero(v.h), v.c === 'si'), o = pos(v.o), q = r.neto - o;
      return salida('Salario neto', q, [['Salario bruto', v.sal], ['Seguro de salud (5,5%)', -v.sal * 0.055], ['Pensión IVM (4,33%)', -v.sal * 0.0433], ['Banco Popular (1%)', -v.sal * 0.01], ['Impuesto de renta', 0 - r.renta], o && ['Otros rebajos', -o]],
        [`De ${$f(v.sal)} brutos te quedan <strong>${$f(q)}</strong>, el ${n(q / v.sal * 100, 1)}%.`, r.renta ? '' : 'Con este salario no pagás impuesto de renta.'], { barra: [['Neto', q, COR.a], ['Caja y Banco Popular', r.caja, COR.c], ['Renta', r.renta, COR.b]] });
    },
    claves: [/(salario|sueldo) (neto|liquido)|cuanto me (queda|rebajan|depositan)|si gano|gano \d/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'salario-bruto', prioridad: 14, titulo: 'De salario neto a bruto', corto: 'Qué bruto pedir para recibir lo que querés.',
    desc: 'Decinos cuánto querés recibir en tu cuenta y calculamos el salario bruto que tenés que negociar.',
    fuentes: [F.cargas, F.renta], ayuda: ayudaRenta, campos: [din('q', 'Salario neto que querés', 600000), hijos(), cony()],
    calcular(v) { if (!(v.q > 0)) return error('Escribí cuánto querés recibir.'); const s = brutoDe(v.q, entero(v.h), v.c === 'si'), r = neto(s, entero(v.h), v.c === 'si'); return salida('Bruto a pedir', s, [['Caja y Banco Popular', -r.caja], ['Impuesto de renta', 0 - r.renta], ['Salario neto', r.neto]], `Para recibir ${$f(v.q)} pedí <strong>${$f(s)}</strong> brutos.`); },
    claves: [/neto a bruto|que bruto|quiero (recibir|ganar)/], desdeTexto: h => ({ q: primero(h) })
  });
  T({
    id: 'renta-del-salario', prioridad: 10, titulo: 'Impuesto de renta del salario 2027', tituloCorto: 'Renta del salario', corto: 'Tramo por tramo, con créditos.',
    desc: 'Mirá cuánto impuesto de renta te rebajan del salario en 2027 y cuánto sale de cada tramo.',
    fuentes: [F.renta], ayuda: `${ayudaRenta} Los créditos son de ${$f(D.hijo)} por hijo y ${$f(D.conyuge)} por cónyuge, por mes.`, campos: [sal(1500000), hijos(), cony()],
    calcular(v) {
      if (falta(v)) return falta(v); const r = neto(v.sal, entero(v.h), v.c === 'si'), E = D.renta;
      return salida('Renta del mes', r.renta, [...E.map(([d, t], i) => { const x = Math.max(0, Math.min(v.sal, i + 1 < E.length ? E[i + 1][0] : Infinity) - d); return t && x ? [`${t}% sobre ${$f(x)}`, x * t / 100] : null; }), r.cred && ['Créditos fiscales', -r.cred], ['Parte de tu salario', r.renta / v.sal * 100, 'pct'], ['En el año', r.renta * 12]],
        r.renta ? `Te rebajan <strong>${$f(r.renta)}</strong> por mes, el ${n(r.renta / v.sal * 100, 1)}% de tu salario.` : `No pagás: el impuesto empieza después de ${$f(923000)}.`);
    },
    claves: [/renta.*(salario|sueldo|asalariad)|impuesto (al salario|de renta|sobre la renta)/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'aguinaldo', prioridad: 9, titulo: 'Calculadora de aguinaldo', corto: 'Lo ganado de diciembre a noviembre, entre 12.',
    desc: 'Calculá tu aguinaldo con lo que ganaste entre diciembre y noviembre, también si entraste a mitad de año.',
    fuentes: [F.mtss, F.calendario], ayuda: 'Se suman los salarios brutos ordinarios y extraordinarios del 1 de diciembre al 30 de noviembre y se divide entre 12. No paga cuotas de la Caja ni renta, y se deposita en los primeros 20 días de diciembre. Los subsidios por incapacidad no se suman; la licencia de maternidad sí.',
    campos: [din('sal', 'Salario bruto por mes', 500000), num('m', 'Meses trabajados en el período', 12, 'meses'), din('e', 'Extras y comisiones del período', 0, 'La suma de todo el año.')],
    calcular(v) { if (falta(v)) return falta(v); const m = Math.min(12, pos(v.m)), t = v.sal * m + pos(v.e), a = t / 12; return salida('Aguinaldo', a, [['Total ganado en el período', t], ['Dividido entre', 12, 'num'], ['Se rebaja', 0]], [`Te corresponden <strong>${$f(a)}</strong>, sin rebajos.`, m < 12 ? 'Como trabajaste menos de 12 meses, es proporcional.' : '']); },
    claves: [/aguinaldo/], desdeTexto: h => ({ sal: primero(h), m: h.meses })
  });
  T({
    id: 'salario-escolar', prioridad: 20, titulo: 'Calculadora de salario escolar', corto: 'El 8,33% que se cobra en enero.',
    desc: 'Mirá cuánto juntás de salario escolar en el año y cuánto te rebajan por mes si tu empresa lo ofrece como ahorro.',
    fuentes: [F.mtss], ayuda: 'En el sector público es un componente del salario que se paga en enero y equivale a 8,33% de lo ganado en el año. En la empresa privada es voluntario: te rebajan un porcentaje cada mes y te lo devuelven en enero.',
    campos: [sal(500000), num('m', 'Meses trabajados en el año', 12, 'meses'), pct('p', 'Porcentaje', 8.33)],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal * pos(v.p) / 100, t = x * Math.min(12, pos(v.m)); return salida('Salario escolar bruto', t, [['Por mes', x], ['Meses', Math.min(12, pos(v.m)), 'num']], `En enero juntás cerca de <strong>${$f(t)}</strong>, antes de los rebajos que apliquen.`); },
    claves: [/salario escolar/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'salario-anual', prioridad: 28, titulo: 'Cuánto ganás en todo el año', corto: 'Doce salarios netos y el aguinaldo.',
    desc: 'Sumá tus 12 salarios netos y el aguinaldo para saber lo que entra de verdad en el año.',
    fuentes: [F.cargas, F.renta], ayuda: `El aguinaldo llega completo, sin Caja ni renta. ${ayudaRenta}`, campos: [sal(), hijos(), cony()],
    calcular(v) { if (falta(v)) return falta(v); const r = neto(v.sal, entero(v.h), v.c === 'si'), t = r.neto * 12 + v.sal; return salida('Neto del año', t, [['12 salarios netos', r.neto * 12], ['Aguinaldo', v.sal], ['Promedio por mes', t / 12], ['Rebajos del año', -(r.caja + r.renta) * 12]], `En el año te entran <strong>${$f(t)}</strong>, como si fueran ${$f(t / 12)} por mes.`); },
    claves: [/(salario|sueldo|gano).*(anual|al ano|en el ano)/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'dos-trabajos', prioridad: 35, titulo: 'Renta con dos trabajos', corto: 'Lo que falta si cada patrono te calcula por separado.',
    desc: 'Compará la renta que te rebaja cada patrono con la que corresponde por la suma de tus dos salarios.',
    fuentes: [F.renta], ayuda: 'El tramo exento se usa una sola vez. Si los dos patronos lo aplican, falta impuesto por pagar y la diferencia te toca a vos.',
    campos: [din('a', 'Salario bruto del primer trabajo', 900000), din('b', 'Salario bruto del segundo', 500000)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completá los dos salarios.'); const r = x => franjas(x, D.renta), d = r(v.a + v.b) - r(v.a) - r(v.b); return salida('Falta por pagar cada mes', d, [['Renta sobre la suma', r(v.a + v.b)], ['Rebaja el primero', 0 - r(v.a)], ['Rebaja el segundo', 0 - r(v.b)], ['Diferencia en 12 meses', d * 12]], d ? [`Entre los dos te están rebajando <strong>${$f(d)}</strong> de menos por mes.`, 'Avisale a uno de los patronos para que no aplique el tramo exento.'] : 'Entre los dos salarios no pasás el monto exento.'); },
    claves: [/dos (trabajos|salarios|patronos)|segundo trabajo/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
  T({
    id: 'vacaciones', prioridad: 12, titulo: 'Calculadora de vacaciones', corto: 'Días ganados y cuánto valen.',
    desc: 'Mirá cuántos días de vacaciones tenés según tu fecha de ingreso, cuántos te quedan y cuánto te pagan si te vas.',
    fuentes: [F.mtss], ayuda: 'El mínimo legal es de dos semanas por cada 50 semanas trabajadas. Si la relación termina antes, corresponde un día por mes trabajado. Acá contamos un día por mes: 12 días hábiles al año. Algunas empresas y convenios dan más.',
    campos: [sal(500000), dt('i', 'Fecha de ingreso', '2025-02-03'), dt('f', 'Calcular hasta', '2026-12-30'), num('t', 'Días que ya tomaste', 10, 'días')],
    calcular(v) { const a = parse(v.i), b = parse(v.f); if (falta(v)) return falta(v); if (!a || !b || b <= a) return error('Revisá las fechas.'); const g = Math.floor(mesesEntre(a, b)), q = g - pos(v.t), x = v.sal / 30; return salida('Días disponibles', q, [['Días ganados', g, 'num'], ['Días tomados', pos(v.t), 'num'], ['Valor de un día', x], ['Si te vas, te pagan', Math.max(0, q) * x]], q >= 0 ? `Tenés <strong>${n(q)} días</strong> disponibles.` : 'Ya tomaste más días de los que ganaste.', { f: 'num', u: 'días' }); },
    claves: [/vacaciones/], desdeTexto: h => ({ sal: primero(h) })
  });

  const total = (s, m, prea, ces, diasVac, mAg, daPre) => {
    const d = s / 30, c = cesantia(m), p = preaviso(m); // un mes de preaviso equivale a un salario
    const o = { ces: ces ? c.dias * d : 0, pre: prea ? p * d : 0, vac: pos(diasVac) * d, agu: s * Math.min(12, pos(mAg)) / 12, debe: daPre ? p * d : 0, c, p };
    o.total = o.ces + o.pre + o.vac + o.agu; return o;
  };
  T({
    id: 'liquidacion', prioridad: 8, titulo: 'Calculadora de liquidación laboral', corto: 'Preaviso, cesantía, vacaciones y aguinaldo.',
    desc: 'Calculá tu liquidación por despido con responsabilidad patronal: preaviso, cesantía, vacaciones y aguinaldo.',
    fuentes: [F.cesantia, F.mtss], ayuda: 'El preaviso es de una semana entre 3 y 6 meses de trabajo, 15 días hasta el año y un mes después. La cesantía paga entre 19,5 y 22 días por año según tu antigüedad, con tope de ocho años. Se usa el promedio de salarios brutos de los últimos seis meses. No incluye días trabajados sin pagar.',
    campos: [din('sal', 'Salario bruto promedio de los últimos 6 meses', 600000), dt('i', 'Fecha de ingreso', '2022-03-01'), dt('f', 'Fecha de salida', '2026-12-30'), siNo('p', '¿Te dieron el preaviso trabajado?'), num('v', 'Días de vacaciones pendientes', 6, 'días'), num('a', 'Meses de aguinaldo acumulado', 1, 'meses', 'Desde el 1 de diciembre.')],
    calcular(v) {
      const a = parse(v.i), b = parse(v.f); if (falta(v)) return falta(v); if (!a || !b || b <= a) return error('Revisá las fechas.');
      const m = mesesEntre(a, b), r = total(v.sal, m, v.p !== 'si', true, v.v, v.a);
      return salida('Liquidación estimada', r.total, [['Antigüedad', `${Math.floor(m / 12)} años y ${Math.floor(m % 12)} meses`, 'texto'], [`Preaviso (${r.p} días)`, r.pre], [`Cesantía (${n(r.c.dias)} días)`, r.ces], ['Vacaciones', r.vac], ['Aguinaldo proporcional', r.agu]], [`Te corresponden cerca de <strong>${$f(r.total)}</strong>.`, m < 3 ? 'Con menos de tres meses no hay preaviso ni cesantía.' : m > 96 ? 'La cesantía llega al tope de ocho años.' : 'Aparte, podés retirar tu Fondo de Capitalización Laboral.'], { barra: [['Preaviso', r.pre, COR.c], ['Cesantía', r.ces, COR.a], ['Vacaciones', r.vac, COR.d], ['Aguinaldo', r.agu, COR.e]] });
    },
    claves: [/liquidacion|me (despidieron|echaron)|despido|prestaciones/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'renuncia', prioridad: 11, titulo: 'Liquidación por renuncia', corto: 'Qué te pagan si renunciás.',
    desc: 'Mirá qué cobrás si renunciás, cuánto preaviso tenés que dar y qué pasa si no lo das.',
    fuentes: [F.cesantia, F.mtss], ayuda: 'Al renunciar cobrás vacaciones y aguinaldo proporcional. No hay cesantía. El preaviso lo das vos, en el mismo plazo que tendría la empresa. Si no lo das, el patrono puede reclamarlo, aunque no puede rebajarlo por su cuenta sin tu acuerdo.',
    campos: [sal(600000), dt('i', 'Fecha de ingreso', '2022-03-01'), dt('f', 'Fecha de salida', '2026-12-30'), siNo('p', '¿Vas a dar el preaviso?', 'si'), num('v', 'Días de vacaciones pendientes', 6, 'días'), num('a', 'Meses de aguinaldo acumulado', 1, 'meses', 'Desde el 1 de diciembre.')],
    calcular(v) { const a = parse(v.i), b = parse(v.f); if (falta(v)) return falta(v); if (!a || !b || b <= a) return error('Revisá las fechas.'); const m = mesesEntre(a, b), r = total(v.sal, m, false, false, v.v, v.a, true); return salida('Te pagan', r.total, [['Vacaciones', r.vac], ['Aguinaldo proporcional', r.agu], ['Preaviso que tenés que dar', r.p, 'num', 'días'], v.p !== 'si' && ['Pueden reclamarte', r.debe]], [`Al renunciar cobrás <strong>${$f(r.total)}</strong>, más los días trabajados.`, 'También podés retirar tu Fondo de Capitalización Laboral.']); },
    claves: [/renunci/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'cesantia', prioridad: 13, titulo: 'Calculadora de cesantía', corto: 'Días por año según tu antigüedad.',
    desc: 'Mirá cuántos días de cesantía te tocan según tus años de trabajo y cuánto es en plata.',
    fuentes: [F.cesantia], ayuda: 'Con 3 a 6 meses son 7 días; con 6 meses a un año, 14. Después se paga por año, entre 19,5 y 22 días, según cuántos años llevás. Se cuentan hasta ocho años. La fracción del último año suma si pasa de seis meses.',
    campos: [din('sal', 'Salario bruto promedio de los últimos 6 meses', 600000), num('y', 'Años completos', 5, 'años'), num('m', 'Meses adicionales', 3, 'meses')],
    calcular(v) { if (falta(v)) return falta(v); const m = entero(v.y) * 12 + Math.min(11, entero(v.m)), c = cesantia(m); return salida('Cesantía', c.dias * v.sal / 30, [['Días en total', c.dias, 'num'], c.porAnio && ['Días por año', c.porAnio, 'num'], c.anios && ['Años que se pagan', c.anios, 'num'], ['Valor de un día', v.sal / 30]], c.dias ? `Te corresponden <strong>${n(c.dias)} días</strong> de salario.` : 'Con menos de tres meses no hay cesantía.'); },
    claves: [/cesantia/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'preaviso', prioridad: 18, titulo: 'Calculadora de preaviso', corto: 'Cuántos días y hasta qué fecha.',
    desc: 'Mirá cuántos días de preaviso corresponden, hasta qué fecha llegan y cuánto valen si no se trabajan.',
    fuentes: [F.cesantia], ayuda: 'Vale para contratos por tiempo indefinido y corre igual para el patrono y para el trabajador. Durante el preaviso que da la empresa tenés un día libre por semana, con pago, para buscar trabajo.',
    campos: [sal(600000), num('m', 'Meses trabajados', 30, 'meses'), dt('f', 'Día en que se avisa', '2027-01-04')],
    calcular(v) { if (falta(v)) return falta(v); const p = preaviso(pos(v.m)), f = parse(v.f); if (!f) return error('Elegí la fecha.'); const fin = p === 30 ? new Date(f.getFullYear(), f.getMonth() + 1, f.getDate()) : mas(f, p); return salida('Preaviso', p === 30 ? '1 mes' : `${p} días`, [['Llega hasta el', fecha(fin), 'texto'], ['Si no se trabaja, vale', v.sal * p / 30]], p ? `Corresponde <strong>${p === 30 ? 'un mes' : p + ' días'}</strong> de preaviso.` : 'En los primeros tres meses no hace falta preaviso.', { f: 'texto' }); },
    claves: [/preaviso/], desdeTexto: h => ({ m: h.meses })
  });
  const JOR = { d: ['Diurna', 8], m: ['Mixta', 7], n: ['Nocturna', 6] };
  T({
    id: 'horas-extra', prioridad: 10, titulo: 'Calculadora de horas extra', corto: 'Tiempo y medio, y doble en feriados.',
    desc: 'Calculá cuánto te tienen que pagar por tus horas extra según tu jornada: diurna, mixta o nocturna.',
    fuentes: [F.mtss], ayuda: 'La hora extra se paga a tiempo y medio: 50% más. Las que hacés en un feriado, por encima de la jornada, se calculan sobre el día que ya vale doble: por eso acá valen el triple de una hora común. La hora sale del salario mensual dividido entre 30 días y las horas de tu jornada: 8 de día, 7 mixta o 6 de noche. La jornada con extras no puede pasar de 12 horas por día.',
    campos: [sal(500000), op('j', 'Jornada', 'd', Object.entries(JOR).map(([k, x]) => [k, x[0]])), num('h', 'Horas extra en días comunes', 10, 'horas'), num('f', 'Horas extra en feriado', 0, 'horas')],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30 / JOR[v.j][1], a = pos(v.h) * x * 1.5, b = pos(v.f) * x * 3; return salida('Por tus horas extra', a + b, [['Valor de tu hora', x], ['Hora extra', x * 1.5], ['Días comunes', a], b && ['Feriado', b], ['Salario del mes con extras', v.sal + a + b]], `Suman <strong>${$f(a + b)}</strong> brutos. Pagan Caja y renta, y cuentan para el aguinaldo.`); },
    claves: [/horas? extra|extras/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'feriado-trabajado', prioridad: 16, titulo: 'Feriado trabajado: cuánto te pagan', tituloCorto: 'Feriado trabajado', corto: 'Pago doble según cómo cobrás.',
    desc: 'Mirá cuánto te tienen que pagar por trabajar un feriado, según si te pagan por mes o por día, y si el feriado es de pago obligatorio.',
    fuentes: [F.feriados, F.mtss], ayuda: 'Si te pagan por mes o quincena, el feriado ya está dentro del salario: por trabajarlo se agrega un día más. Si te pagan por semana en una actividad que no es comercio, el feriado obligatorio trabajado se paga doble y el que no es obligatorio, sencillo.',
    campos: [sal(500000), op('t', 'Cómo te pagan', 'm', [['m', 'Por mes o quincena'], ['s', 'Por semana o por día']]), op('o', 'Tipo de feriado', 'o', [['o', 'Pago obligatorio'], ['n', 'Pago no obligatorio']]), num('d', 'Feriados trabajados', 1, 'días')],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30, k = v.t === 'm' ? 1 : v.o === 'o' ? 2 : 1, t = x * k * pos(v.d); return salida(v.t === 'm' ? 'Se agrega a tu salario' : 'Te pagan por esos días', t, [['Valor de un día', x], ['Feriados', pos(v.d), 'num']], v.t === 'm' ? `Además de tu salario completo te pagan <strong>${$f(t)}</strong>.` : `Por esos días te pagan <strong>${$f(t)}</strong>.`); },
    claves: [/feriado.*(trabaj|pag)|trabaj.*feriado/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'incapacidad', prioridad: 15, titulo: 'Calculadora de incapacidad de la Caja', tituloCorto: 'Incapacidad', corto: 'Qué paga el patrono y qué paga la Caja.',
    desc: 'Mirá cuánto cobrás cuando estás incapacitado por enfermedad: los tres primeros días y desde el cuarto.',
    fuentes: [F.incapacidad], ayuda: 'Los tres primeros días los paga el patrono, al menos la mitad del salario. Desde el cuarto paga la Caja un subsidio de hasta 60% del promedio de tus salarios. No vale para accidentes de trabajo, que cubre la póliza de riesgos del trabajo. El patrono no está obligado a completar el resto.',
    campos: [sal(500000), num('d', 'Días de incapacidad', 10, 'días'), pct('p', 'Lo que paga el patrono los tres primeros días', 50)],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30, d = entero(v.d), a = Math.min(3, d) * x * pos(v.p) / 100, b = Math.max(0, d - 3) * x * 0.6; return salida('Cobrás por la incapacidad', a + b, [['Paga el patrono', a], ['Paga la Caja', b], ['Con salario normal serían', d * x], ['Dejás de recibir', d * x - a - b]], `Por ${d} días cobrás cerca de <strong>${$f(a + b)}</strong>.`); },
    claves: [/incapacidad|incapacitad|enferm/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'licencia-maternidad', prioridad: 19, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: 'Un mes antes y tres después del parto.',
    desc: 'Poné la fecha probable de parto y mirá cuándo empieza y termina tu licencia, y cuánto cobrás.',
    fuentes: [F.issa, F.incapacidad], ayuda: 'La licencia es de un mes antes del parto y tres después. Cobrás el 100% del salario: la mitad la paga el patrono y la otra mitad, la Caja. Al volver tenés derecho a una hora diaria de lactancia. Está prohibido despedir a una trabajadora embarazada o en lactancia sin una falta grave probada.',
    campos: [sal(500000), dt('f', 'Fecha probable de parto', '2027-04-15')],
    calcular(v) { if (falta(v)) return falta(v); const f = parse(v.f); if (!f) return error('Elegí la fecha.'); const M = k => new Date(f.getFullYear(), f.getMonth() + k, f.getDate()); return salida('Cobrás en los cuatro meses', v.sal * 4, [['Empieza el', fecha(M(-1)), 'texto'], ['Termina el', fecha(M(3)), 'texto'], ['Paga el patrono', v.sal * 2], ['Paga la Caja', v.sal * 2]], `Tu licencia va del <strong>${fecha(M(-1))}</strong> al <strong>${fecha(M(3))}</strong>, antes de rebajos.`); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'licencia-paternidad', prioridad: 24, titulo: 'Licencia de paternidad', corto: 'Dos días por semana durante un mes.',
    desc: 'Mirá cuántos días te tocan por el nacimiento de tu hijo, hasta cuándo y cuánto valen.',
    fuentes: [F.issa], ayuda: 'En el sector privado son dos días por semana durante las primeras cuatro semanas desde el nacimiento, con el salario completo: ocho días. Lo pagan a medias el patrono y la Caja. En el sector público hay reglas propias, con más días.',
    campos: [sal(500000), dt('f', 'Fecha de nacimiento', '2027-01-15')],
    calcular(v) { if (falta(v)) return falta(v); const f = parse(v.f); if (!f) return error('Elegí la fecha.'); return salida('Días de licencia', 8, [['Podés tomarlos hasta el', fecha(mas(f, 28)), 'texto'], ['Valor de esos días', v.sal / 30 * 8]], 'Te tocan <strong>8 días</strong> pagos, dos por semana.', { f: 'num', u: 'días' }); },
    claves: [/paternidad/]
  });
  const MIN = D.minimos.map(m => [m[0], m[1]]);
  T({
    id: 'salario-minimo', prioridad: 9, titulo: 'Salario mínimo en Costa Rica 2027', tituloCorto: 'Salario mínimo 2027', corto: 'Por ocupación: mes, quincena, día y hora.',
    desc: 'Elegí tu ocupación y mirá el salario mínimo de 2027 por mes, quincena, día y hora, y si el tuyo está por debajo.',
    fuentes: [F.minimos, F.valores], ayuda: 'Rige desde el 1 de enero de 2027, con un aumento general de 1,70% (decreto 45994-MTSS). El decreto fija el monto por jornada y el mes se paga por 30 días. Son montos brutos, para jornada completa.',
    campos: [op('o', 'Ocupación', 'nc', MIN), din('s', 'Tu salario bruto por mes (opcional)', 0)],
    calcular(v) { const m = D.minimos.find(x => x[0] === v.o), M = m[2] * 30, d = v.s > 0 ? v.s - M : 0; return salida('Mínimo por mes', M, [['Por quincena', m[2] * 15], ['Por día', m[2]], ['Por hora, jornada diurna', m[2] / 8], ['Neto por mes', neto(M).neto], v.s > 0 && [d >= 0 ? 'Estás por encima en' : 'Te faltan', Math.abs(d)]], [`${m[1]}: <strong>${$f(M)}</strong> brutos por mes.`, d < 0 ? 'Tu salario está por debajo del mínimo. Podés denunciarlo ante el Ministerio de Trabajo.' : ''], { ranking: { titulo: 'Los mínimos de 2027 por mes', filas: D.minimos.map(x => ({ id: x[0], l: x[1], v: x[2] * 30 })), actual: v.o } }); },
    claves: [/salario minimo|sueldo minimo/]
  });
  T({
    id: 'valor-hora', prioridad: 26, titulo: 'Cuánto vale tu hora de trabajo', corto: 'Por hora, día, semana y quincena.',
    desc: 'Pasá tu salario mensual a valor por hora, por día, por semana y por quincena.',
    fuentes: [F.mtss], ayuda: 'El día sale de dividir el mes entre 30 y la hora, de dividir el día entre las horas de tu jornada: 8 diurna, 7 mixta o 6 nocturna.', campos: [sal(500000), op('j', 'Jornada', 'd', Object.entries(JOR).map(([k, x]) => [k, x[0]]))],
    calcular(v) { if (falta(v)) return falta(v); const d = v.sal / 30; return salida('Valor de tu hora', d / JOR[v.j][1], [['Por día', d], ['Por semana', d * 7], ['Por quincena', d * 15], ['Hora extra', d / JOR[v.j][1] * 1.5]], `Tu hora vale <strong>${$f(d / JOR[v.j][1])}</strong> brutos.`); },
    claves: [/(vale|valor).*hora|salario por hora/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'medio-tiempo', prioridad: 27, titulo: 'Salario de medio tiempo', corto: 'Mínimo y Caja con jornada parcial.',
    desc: 'Mirá el salario mínimo que corresponde por menos horas y si tu patrono tiene que cotizar por la base mínima.',
    fuentes: [F.minimos, F.indep], ayuda: `El mínimo baja en proporción a las horas. La Caja usa una base mínima: en 2026 era de ${$f(D.baseSem)} para salud y ${$f(D.baseIvm)} para pensión. Hay una base reducida para quienes ganan menos en ciertos casos, así que confirmalo en la Caja.`, campos: [op('o', 'Ocupación', 'nc', MIN), num('h', 'Horas por semana', 24, 'horas')],
    calcular(v) { const m = D.minimos.find(x => x[0] === v.o)[2] * 30, h = Math.min(48, pos(v.h)); if (!h) return error('Escribí las horas.'); const s = m * h / 48; return salida('Mínimo por esas horas', s, [['Jornada completa', m], ['Parte de la jornada', h / 48 * 100, 'pct'], ['Neto aproximado', neto(s).neto]], `Por ${n(h)} horas semanales corresponden al menos <strong>${$f(s)}</strong> brutos.`); },
    claves: [/medio tiempo|jornada parcial|media jornada/]
  });
  T({
    id: 'costo-empleado', prioridad: 13, titulo: 'Cuánto cuesta un empleado', corto: 'Salario, cargas y provisiones.',
    desc: 'Sumá al salario las cargas patronales, el aguinaldo, las vacaciones y la cesantía para saber el costo real de contratar.',
    fuentes: [F.cargas, F.mtss], ayuda: `Las cargas patronales suman ${n(PATRONO)}%: salud 9,25%, pensión 5,58%, otras instituciones 7,25% y Ley de Protección al Trabajador 4,75%. Se agregan aguinaldo (8,33%), vacaciones (4,17%), una reserva para cesantía (5,33%) y la póliza de riesgos del trabajo, que depende de la actividad.`,
    campos: [sal(500000, 'Lo que acordás con la persona.'), pct('p', 'Póliza de riesgos del trabajo', 1.5, 'Depende de la actividad.'), siNo('c', '¿Sumar reserva para cesantía?', 'si')],
    calcular(v) { if (falta(v)) return falta(v); const s = v.sal, a = s * PATRONO / 100, g = s / 12, va = s * 0.0417, c = v.c === 'si' ? s * 0.0533 : 0, p = s * pos(v.p) / 100, t = s + a + g + va + c + p; return salida('Costo por mes', t, [['Salario', s], [`Cargas patronales (${n(PATRONO)}%)`, a], ['Aguinaldo', g], ['Vacaciones', va], c && ['Reserva para cesantía', c], ['Póliza', p], ['Costo del año', t * 12]], `Cada mes te cuesta <strong>${$f(t)}</strong>, ${n(t / s * 100 - 100, 0)}% más que el salario. La persona recibe ${$f(neto(s).neto)}.`, { barra: [['Salario', s, COR.a], ['Cargas', a, COR.b], ['Provisiones', g + va + c, COR.c], ['Póliza', p, COR.d]] }); },
    claves: [/(cuesta|costo).*(empleado|trabajador)|cargas (sociales|patronales)|contratar/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'trabajo-domestico', prioridad: 14, titulo: 'Trabajo doméstico: salario y Caja', tituloCorto: 'Trabajo doméstico', corto: 'Mínimo 2027 por horas y costo total.',
    desc: 'Calculá el salario mínimo de una trabajadora doméstica según sus horas y lo que hay que pagar a la Caja.',
    fuentes: [F.minimos, F.cargas], ayuda: `El mínimo de 2027 es de ${$f(D.domestico)} por día, ${$f(D.domestico * 30)} por mes. Tiene los mismos derechos que cualquier trabajador: aguinaldo, vacaciones, feriados, Caja y póliza. La Caja tiene una base reducida para jornadas cortas en servicio doméstico: el costo de acá usa el porcentaje completo sobre el salario.`,
    campos: [num('h', 'Horas por semana', 48, 'horas'), din('s', 'Salario acordado (opcional)', 0)],
    calcular(v) { const h = Math.min(48, pos(v.h)); if (!h) return error('Escribí las horas.'); const m = D.domestico * 30 * h / 48, s = v.s > 0 ? v.s : m, a = s * PATRONO / 100; return salida('Salario mínimo por mes', m, [v.s > 0 && ['Salario acordado', s], ['Cargas del patrono', a], ['Aguinaldo del año', s], ['Costo por mes con aguinaldo', s + a + s / 12], ['Recibe la trabajadora', neto(s).neto]], [`Por ${n(h)} horas semanales el mínimo es <strong>${$f(m)}</strong> brutos.`, s < m ? 'El salario acordado está por debajo del mínimo.' : '']); },
    claves: [/domestic|empleada|servidora/]
  });
  T({
    id: 'aumento-salario', prioridad: 25, titulo: 'Aumento de salario: cuánto te queda', tituloCorto: 'Aumento de salario', corto: 'Lo que llega a tu bolsillo.',
    desc: 'Mirá cuánto de un aumento llega de verdad a tu cuenta y si le gana a la inflación.',
    fuentes: [F.renta, F.ipc], ayuda: `Compara el neto antes y después. La inflación de los 12 meses a noviembre de 2026 fue de ${n(D.inflacion)}%.`, campos: [sal(), pct('p', 'Aumento', 3)],
    calcular(v) { if (falta(v)) return falta(v); const s = v.sal * (1 + (v.p || 0) / 100), a = neto(v.sal).neto, b = neto(s).neto; return salida('Neto de más por mes', b - a, [['Bruto nuevo', s], ['Neto anterior', a], ['Neto nuevo', b], ['Contra la inflación', (v.p || 0) - D.inflacion, 'pct']], `De un aumento de ${$f(s - v.sal)} te quedan <strong>${$f(b - a)}</strong>.`); },
    claves: [/aumento.*(salario|sueldo)/], desdeTexto: h => ({ sal: primero(h), p: h.pct })
  });
  T({
    id: 'embargo-de-salario', prioridad: 22, titulo: 'Embargo de salario: cuánto te pueden quitar', tituloCorto: 'Embargo de salario', corto: 'Lo que protege la ley y lo que no.',
    desc: 'Calculá el máximo que te pueden embargar del salario por deudas, según el artículo 172 del Código de Trabajo.',
    fuentes: [{ t: 'AG Legal: embargos en Costa Rica', url: 'https://aglegal.com/es/calculadora-embargos-costa-rica/' }, F.minimos], ayuda: `El salario mínimo más bajo del decreto no se puede tocar: en 2027 es de ${$f(D.domestico * 30)}. De lo que queda después de Caja y renta, se embarga la octava parte hasta tres veces ese mínimo, y la cuarta parte de lo demás. Las pensiones alimentarias siguen otra regla.`,
    campos: [sal(900000), din('a', 'Pensión alimentaria que ya te rebajan', 0)],
    calcular(v) { if (falta(v)) return falta(v); const q = neto(v.sal).neto - pos(v.a), m = D.domestico * 30, b = pos(q - m), x = Math.min(b, 3 * m) / 8 + pos(b - 3 * m) / 4; return salida('Embargo máximo por mes', x, [['Salario neto', q], ['Parte intocable', m], ['Parte embargable', b], ['Te queda', q - x]], x ? `Te pueden quitar hasta <strong>${$f(x)}</strong> por mes.` : 'Tu salario no es embargable por deudas comunes.'); },
    claves: [/embarg/], desdeTexto: h => ({ sal: primero(h) })
  });
})();
