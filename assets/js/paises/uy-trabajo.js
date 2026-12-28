/* Uruguay: sueldo y trabajo */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, tasaFonasa, aportes, irpfMes, franjas, liquido, nominalDe, diasLicencia, vacacional, FAM, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, famCampo, COR, primero, notaBPC } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const sal = (v = 60000, nota = 'Nominal: antes de BPS e IRPF.') => din('sal', 'Sueldo nominal por mes', v, nota);
  const hijos = (v = 0) => num('hijos', 'Hijos a cargo que deducís en IRPF', v, 'hijos', 'Si el otro padre también deduce, poné la mitad de los hijos.');
  const falta = v => !(v.sal > 0) && error('Escribí tu sueldo nominal.');
  const ant = (v = 3) => num('ant', 'Años de antigüedad', v, 'años');
  const mesesEntre = (a, b) => dias(a, b) / 365.25 * 12;
  const F_NOCTURNO = { t: 'Ley 19.313: trabajo nocturno', url: 'https://www.impo.com.uy/bases/leyes/19313-2015' };
  const F_PARO = { t: 'MTSS: seguro de paro', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/seguro-paro' };
  const F_ENF = { t: 'BPS: subsidio por enfermedad', url: 'https://www.bps.gub.uy/4774/subsidio-por-enfermedad.html' };
  const F_SV = { t: 'MTSS: salario vacacional', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/salario-vacacional' };

  T({
    id: 'sueldo-liquido', prioridad: 9, titulo: 'Calculadora de sueldo líquido', corto: 'De nominal a líquido, con BPS, FONASA e IRPF.',
    desc: 'Poné tu sueldo nominal y mirá cuánto te descuentan de aporte jubilatorio, FONASA, FRL e IRPF, y cuánto cobrás en la mano.',
    fuentes: [F.valores, F.fonasa, F.irpf],
    ayuda: `Del nominal se descuenta 15 % de aporte jubilatorio, FONASA (entre 3 % y 8 % según tu sueldo y tu familia), 0,1 % del Fondo de Reconversión Laboral y el IRPF por franjas. ${notaBPC}`,
    campos: [sal(), famCampo(), hijos(), din('otros', 'Otros descuentos del mes', 0, 'Sindicato, cooperativa, préstamos, garantía de alquiler…')],
    calcular(v) {
      if (falta(v)) return falta(v);
      const r = liquido(v.sal, v.fam, entero(v.hijos)), o = pos(v.otros), q = r.liquido - o;
      return salida('Sueldo líquido', q, [['Sueldo nominal', v.sal], ['Aporte jubilatorio (15 %)', -r.ap.jub], [`FONASA (${n(r.ap.tasaFonasa)} %)`, -r.ap.fonasa], ['Fondo de Reconversión Laboral', -r.ap.frl], ['IRPF', 0 - r.irpf.imp], o && ['Otros descuentos', -o]],
        [`De ${$f(v.sal)} nominales te quedan <strong>${$f(q)}</strong>, el ${n(q / v.sal * 100, 1)} %.`, r.irpf.imp ? `Tu franja más alta de IRPF es ${r.irpf.tope} %, pero se cobra solo sobre la parte del sueldo que cae ahí.` : 'Con este sueldo no te retienen IRPF.'],
        { barra: [['Líquido', q, COR.a], ['BPS y FONASA', r.ap.total, COR.c], ['IRPF', r.irpf.imp, COR.b]] });
    },
    claves: [/(sueldo|salario) (liquido|en mano|neto)|cuanto me (queda|descuentan)|nominales|si gano|gano \d/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'sueldo-nominal', prioridad: 10, titulo: 'De sueldo líquido a nominal', corto: 'Qué nominal pedir para cobrar lo que querés.',
    desc: 'Decinos cuánto querés cobrar en la mano y calculamos el sueldo nominal que tenés que negociar.',
    fuentes: [F.valores, F.fonasa, F.irpf], ayuda: `Busca el nominal que, después de BPS, FONASA e IRPF, deja el líquido que pediste. ${notaBPC}`,
    campos: [din('liq', 'Sueldo líquido que querés', 50000), famCampo(), hijos()],
    calcular(v) {
      if (!(v.liq > 0)) return error('Escribí cuánto querés cobrar.');
      const s = nominalDe(v.liq, v.fam, entero(v.hijos)), r = liquido(s, v.fam, entero(v.hijos));
      return salida('Nominal a pedir', s, [['BPS, FONASA y FRL', -r.ap.total], ['IRPF', 0 - r.irpf.imp], ['Sueldo líquido', r.liquido]], [`Para cobrar ${$f(v.liq)} en la mano pedí <strong>${$f(s)}</strong> nominales.`, s < D.sm ? `Ese nominal está por debajo del salario mínimo de jornada completa (${$f(D.sm)}).` : '']);
    },
    claves: [/liquido a nominal|que nominal|quiero (cobrar|ganar)|en la mano/], desdeTexto: h => ({ liq: primero(h) })
  });

  T({
    id: 'irpf-sueldo', prioridad: 8, titulo: 'IRPF del sueldo paso a paso', corto: 'Franjas, deducciones y lo que te retienen.',
    desc: 'Mirá cómo se llega al IRPF que te retienen cada mes: cuánto cae en cada franja y cuánto te restan las deducciones.',
    fuentes: [F.irpf], ayuda: `El sueldo se reparte en franjas medidas en BPC. Hasta 7 BPC (${$f(7 * D.bpc)}) no se paga. Si ganás más de 10 BPC, la base sube 6 % para cubrir aguinaldo y salario vacacional. Las deducciones restan 14 % si ganás hasta 15 BPC por mes y 8 % si ganás más. ${notaBPC}`,
    campos: [sal(90000), famCampo(), hijos(1), op('mitad', '¿Cuánto deducís por los hijos?', '100', [['100', 'Todo'], ['50', 'La mitad']])],
    calcular(v) {
      if (falta(v)) return falta(v);
      const r = liquido(v.sal, v.fam, entero(v.hijos), v.mitad === '50').irpf, E = D.irpf;
      const f = E.map(([d, t], i) => { const a = d * D.bpc, b = i + 1 < E.length ? E[i + 1][0] * D.bpc : Infinity, x = Math.max(0, Math.min(r.base, b) - a); return t && x ? [`${t} % sobre ${$f(x)}`, x * t / 100] : null; });
      return salida('IRPF del mes', r.imp, [r.base > v.sal && ['Base con 6 % agregado', r.base], ...f, ['Deducciones', r.deduc], [`Crédito por deducciones (${r.tasa} %)`, 0 - r.credito], ['Tasa real sobre tu sueldo', r.imp / v.sal * 100, 'pct']],
        r.imp ? `Te retienen <strong>${$f(r.imp)}</strong> por mes, el ${n(r.imp / v.sal * 100, 1)} % de tu nominal.` : 'Con este sueldo y estas deducciones no te retienen IRPF.');
    },
    claves: [/irpf.*(sueldo|mes)|\birpf\b/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'fonasa', prioridad: 30, titulo: 'Calculadora de FONASA', corto: 'Tu porcentaje según sueldo y familia.',
    desc: 'Fijate qué porcentaje de FONASA te toca según tu sueldo y a quién le das cobertura, y cuánto cambia si sumás a tus hijos o a tu pareja.',
    fuentes: [F.fonasa], ayuda: `Hasta 2,5 BPC (${$f(2.5 * D.bpc)}) se paga 3 %, o 5 % con cónyuge a cargo. Por encima: 4,5 % sin familia, 6 % con hijos, 6,5 % con cónyuge y 8 % con los dos. ${notaBPC}`,
    campos: [sal(), famCampo()],
    calcular(v) {
      if (falta(v)) return falta(v);
      const x = f => v.sal * tasaFonasa(v.sal, f) / 100;
      return salida('FONASA por mes', x(v.fam), [['Tu porcentaje', tasaFonasa(v.sal, v.fam), 'pct'], ...FAM.map(([k, l]) => [l === 'Nadie' ? 'Sin nadie a cargo' : `Con ${l.toLowerCase()} a cargo`, x(k)])],
        [`Pagás <strong>${$f(x(v.fam))}</strong> por mes para tu cobertura de salud.`, 'Si a fin de año aportaste más de lo que costó tu cobertura, el BPS te devuelve la diferencia.']);
    },
    claves: [/fonasa(?!.*devol)|mutualista/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'irpf-dos-trabajos', prioridad: 34, titulo: 'IRPF con dos trabajos', corto: 'Cuánto vas a deber si nadie suma tus sueldos.',
    desc: 'Cada empleador te retiene como si fuera tu único sueldo. Calculá cuánto IRPF te falta pagar en el año cuando se suman los dos.',
    fuentes: [F.irpf, F.irpfAnual], ayuda: `Compara el IRPF de los dos sueldos sumados con lo que retiene cada uno por separado. El mínimo no imponible se usa una sola vez. ${notaBPC}`,
    campos: [din('a', 'Sueldo nominal del primer trabajo', 60000), din('b', 'Sueldo nominal del segundo', 40000), famCampo(), hijos()],
    calcular(v) {
      if (!(v.a > 0 && v.b > 0)) return error('Completá los dos sueldos.');
      const h = entero(v.hijos), t = v.a + v.b, ap = aportes(v.a, v.fam).total + aportes(v.b, v.fam).total;
      const jun = irpfMes(t, ap, h).imp, ra = irpfMes(v.a, aportes(v.a, v.fam).total, h).imp, rb = irpfMes(v.b, aportes(v.b, v.fam).total).imp, d = pos(jun - ra - rb);
      return salida('Te faltaría pagar por mes', d, [['IRPF sobre los dos sueldos', jun], ['Retiene el primer trabajo', 0 - ra], ['Retiene el segundo', 0 - rb], ['Diferencia en 12 meses', d * 12]],
        [d ? `Si nadie corrige la retención, en el año vas a deber cerca de <strong>${$f(d * 12)}</strong>. Podés separar ${$f(d)} por mes.` : 'Con estos sueldos la retención alcanza.', 'También podés pedirle a uno de los empleadores que no te aplique el mínimo no imponible.']);
    },
    claves: [/dos (trabajos|empleos|sueldos)|multiempleo|segundo trabajo/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'sueldo-anual', prioridad: 32, titulo: 'Cuánto ganás en todo el año', corto: 'Doce sueldos, aguinaldo y salario vacacional.',
    desc: 'Sumá los 12 sueldos líquidos, los dos medios aguinaldos y el salario vacacional para saber lo que entra de verdad en el año.',
    fuentes: [F.valores, F.irpf, F_SV], ayuda: `El aguinaldo es un sueldo más, repartido en junio y diciembre. El salario vacacional equivale a los días de licencia, al 100 % del jornal líquido. ${notaBPC}`,
    campos: [sal(), ant(), famCampo(), hijos()],
    calcular(v) {
      if (falta(v)) return falta(v);
      const l = liquido(v.sal, v.fam, entero(v.hijos)).liquido, ag = v.sal - aportes(v.sal, v.fam).total, sv = vacacional(v.sal, v.fam, diasLicencia(entero(v.ant))), t = l * 12 + ag + sv;
      return salida('Líquido del año', t, [['12 sueldos líquidos', l * 12], ['Aguinaldo, sin BPS', ag], ['Salario vacacional', sv], ['Promedio por mes', t / 12]], `En el año te entran <strong>${$f(t)}</strong>. Es como cobrar ${$f(t / 12)} por mes.`,
        { barra: [['Sueldos', l * 12, COR.a], ['Aguinaldo', ag, COR.c], ['Salario vacacional', sv, COR.d]] });
    },
    claves: [/(sueldo|gano|ingreso).*(anual|al ano|por ano|todo el ano)/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'aguinaldo', prioridad: 9, titulo: 'Calculadora de aguinaldo', corto: 'La mitad de junio y la de diciembre.',
    desc: 'Calculá tu medio aguinaldo de junio o de diciembre, entero o proporcional, con lo que te descuenta el BPS.',
    fuentes: [{ t: 'Ley 12.840: aguinaldo', url: 'https://www.impo.com.uy/bases/leyes/12840-1960' }, F.valores],
    ayuda: 'El aguinaldo es la doceava parte de todo lo que ganaste en dinero. Junio paga lo ganado del 1 de diciembre al 31 de mayo. Diciembre, lo del 1 de junio al 30 de noviembre. Se descuentan los aportes al BPS. El IRPF ya se cobra repartido en los sueldos con el 6 % agregado.',
    campos: [din('sal', 'Sueldo nominal promedio del semestre', 60000, 'Sumá horas extra, comisiones y nocturnidad.'), num('meses', 'Meses trabajados en el semestre', 6, 'meses'), famCampo()],
    calcular(v) {
      if (falta(v)) return falta(v);
      const m = Math.min(6, pos(v.meses)), x = v.sal * m / 12, d = x * aportes(v.sal, v.fam).total / v.sal;
      return salida('Medio aguinaldo líquido', x - d, [['Ganado en el semestre', v.sal * m], ['Medio aguinaldo nominal', x], ['BPS y FONASA', 0 - d]], `Cobrás cerca de <strong>${$f(x - d)}</strong>${m < 6 ? `, la parte proporcional a ${n(m, 1)} meses` : ''}.`);
    },
    claves: [/aguinaldo/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'salario-vacacional', prioridad: 12, titulo: 'Calculadora de salario vacacional', corto: 'El extra que cobrás antes de la licencia.',
    desc: 'Mirá cuánto te corresponde de salario vacacional según tu sueldo y los días de licencia que vas a tomar.',
    fuentes: [F_SV, F.licencia], ayuda: 'Es el 100 % del jornal líquido por cada día de licencia. El jornal líquido se saca restando los aportes al BPS, sin restar IRPF. Se paga antes de empezar la licencia, aparte del sueldo.',
    campos: [sal(), num('d', 'Días de licencia que tomás', 20, 'días'), famCampo()],
    calcular(v) {
      if (falta(v)) return falta(v);
      const d = pos(v.d), ap = aportes(v.sal, v.fam).total, x = vacacional(v.sal, v.fam, d);
      return salida('Salario vacacional', x, [['Jornal nominal (sueldo ÷ 30)', v.sal / 30], ['Jornal líquido', (v.sal - ap) / 30], ['Días de licencia', d, 'num']], `Por ${n(d)} días de licencia cobrás <strong>${$f(x)}</strong> extra, además de tu sueldo normal.`);
    },
    claves: [/(salario|plus) vacacional/], desdeTexto: h => ({ sal: primero(h), d: h.dias })
  });

  T({
    id: 'licencia', prioridad: 13, titulo: 'Días de licencia que te corresponden', corto: 'Según tu antigüedad y los meses trabajados.',
    desc: 'Calculá cuántos días de licencia anual te tocan por antigüedad o por la parte del año que trabajaste.',
    fuentes: [F.licencia], ayuda: 'Son 20 días por año trabajado. Al cumplir 5 años se suma un día y después uno más cada 4 años (8, 12, 16…). Los días se cuentan corridos, sin contar domingos ni feriados.',
    campos: [ant(6), num('meses', 'Meses trabajados en el año que genera la licencia', 12, 'meses')],
    calcular(v) {
      const a = entero(v.ant), t = diasLicencia(a), m = Math.min(12, pos(v.meses)), x = t * m / 12, prox = a < 5 ? 5 : (Math.floor(a / 4) + 1) * 4;
      return salida('Días de licencia', Math.round(x * 100) / 100, [['Por año completo', t, 'num'], ['Meses trabajados', m, 'num'], ['Ganás otro día al cumplir', prox, 'num', 'años']], `Te corresponden <strong>${n(x)} días</strong>. La licencia ganada en un año se toma al año siguiente.`, { f: 'num', u: 'días' });
    },
    claves: [/\blicencia\b|licencia anual|vacaciones/], desdeTexto: h => ({ ant: h.anios })
  });

  const SALIDA = [sal(50000), dt('ini', 'Fecha de ingreso', '2023-03-01'), dt('fin', 'Último día de trabajo', '2027-01-15'), num('pend', 'Días de licencia sin gozar de años anteriores', 20, 'días'), num('dt', 'Días trabajados sin cobrar', 15, 'días'), famCampo()];
  /* Lo que se paga siempre al egresar: días trabajados, licencia no gozada, salario vacacional y aguinaldo */
  function egreso(v) {
    const a = parse(v.ini), b = parse(v.fin); if (!a || !b || b < a) return null;
    const y = b.getFullYear(), sem = b.getMonth() === 11 ? new Date(y, 11, 1) : b.getMonth() >= 5 ? new Date(y, 5, 1) : new Date(y - 1, 11, 1), max = (x, z) => x > z ? x : z;
    const anios = Math.floor((dias(a, b) + 1) / 365.25), gen = diasLicencia(anios) * Math.min(1, (dias(max(a, new Date(y, 0, 1)), b) + 1) / 365), tasa = aportes(v.sal, v.fam).total / v.sal, j = v.sal / 30;
    const r = { anios, gen, dt: j * pos(v.dt) * (1 - tasa), lic: j * (gen + pos(v.pend)), sv: j * (1 - tasa) * (gen + pos(v.pend)), ag: v.sal / 12 * mesesEntre(max(a, sem), mas(b, 1)) * (1 - tasa), meses: Math.ceil((dias(a, b) + 1) / 365.25 - 0.003) };
    r.total = r.dt + r.lic + r.sv + r.ag; return r;
  }
  const filasEgreso = (e, v) => [['Días trabajados', e.dt], [`Licencia no gozada (${n(e.gen + pos(v.pend))} días)`, e.lic], ['Salario vacacional', e.sv], ['Aguinaldo proporcional', e.ag]];
  const notaEgreso = 'Los días trabajados y el aguinaldo van sin aportes al BPS. No resta IRPF, que depende del ajuste anual.';

  T({
    id: 'despido', prioridad: 9, titulo: 'Calculadora de despido', corto: 'Indemnización más la liquidación final.',
    desc: 'Calculá la indemnización por despido con las partes de aguinaldo, licencia y salario vacacional, y sumale lo que te deben al irte.',
    fuentes: [F.despido, F.licencia], ayuda: `Es una mensualidad por cada año o fracción, con un máximo de seis. A la mensualidad se le suma la doceava parte del aguinaldo, la licencia y el salario vacacional. ${notaEgreso} Las cuentas son para trabajadores mensuales.`,
    campos: SALIDA,
    calcular(v) {
      if (falta(v)) return falta(v);
      const e = egreso(v); if (!e) return error('Revisá las fechas: la de salida tiene que ser posterior al ingreso.');
      const dl = diasLicencia(e.anios) / 12, j = v.sal / 30, base = v.sal + v.sal / 12 + j * dl + vacacional(v.sal, v.fam, dl), m = Math.min(6, e.meses), x = base * m;
      return salida('Total a cobrar', x + e.total, [['Mensualidad con sus partes', base], ['Mensualidades', m, 'num'], ['Indemnización por despido', x], ...filasEgreso(e, v)],
        [`Te corresponden ${m} ${m === 1 ? 'mensualidad' : 'mensualidades'}: <strong>${$f(x)}</strong> de indemnización, más ${$f(e.total)} de liquidación final.`, 'La indemnización legal no paga IRPF. Para reclamar tenés un año desde el despido.'],
        { barra: [['Indemnización', x, COR.a], ['Liquidación final', e.total, COR.c]] });
    },
    claves: [/despid|despedir|indemniz|me echaron/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'renuncia', prioridad: 14, titulo: 'Liquidación por renuncia', corto: 'Lo que te deben cuando te vas vos.',
    desc: 'Si renunciás no hay indemnización, pero te tienen que pagar los días trabajados, la licencia, el salario vacacional y el aguinaldo.',
    fuentes: [F.licencia, F_SV], ayuda: `Suma lo generado hasta el último día. La licencia del año en curso se cuenta desde el 1 de enero y el aguinaldo desde el último 1 de junio o 1 de diciembre. ${notaEgreso}`,
    campos: SALIDA,
    calcular(v) {
      if (falta(v)) return falta(v);
      const e = egreso(v); if (!e) return error('Revisá las fechas: la de salida tiene que ser posterior al ingreso.');
      return salida('Liquidación final', e.total, filasEgreso(e, v), [`Te tienen que pagar cerca de <strong>${$f(e.total)}</strong>.`, 'Si en cambio te despiden por notoria mala conducta, se pierde el aguinaldo proporcional.'],
        { barra: [['Días trabajados', e.dt, COR.a], ['Licencia', e.lic, COR.c], ['Salario vacacional', e.sv, COR.d], ['Aguinaldo', e.ag, COR.e]] });
    },
    claves: [/renunci|liquidacion final|egreso/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'despido-jornalero', prioridad: 20, titulo: 'Despido de jornaleros', corto: '25 jornales por año, con tope de 150.',
    desc: 'La cuenta del despido cuando cobrás por día o por hora: jornales que corresponden, tope y partes de aguinaldo, licencia y salario vacacional.',
    fuentes: [F.despido], ayuda: 'Por cada año con 240 jornadas trabajadas o más corresponden 25 jornales. En un año con menos jornadas, 2 jornales cada 25 trabajados. El tope es 150 jornales. Hace falta haber trabajado al menos 100 jornadas.',
    campos: [din('j', 'Jornal nominal', 1800), num('a', 'Años con 240 jornadas o más', 3, 'años'), num('r', 'Jornadas trabajadas en el resto', 100, 'jornadas', 'El período que no llegó a 240.'), famCampo()],
    calcular(v) {
      if (!(v.j > 0)) return error('Escribí tu jornal.');
      const a = entero(v.a), r = Math.min(239, entero(v.r)); if (!a && r < 100) return error('Con menos de 100 jornadas trabajadas no hay indemnización por despido.');
      const k = Math.min(150, a * 25 + Math.floor(r / 25) * 2), tasa = aportes(v.j * 25, v.fam).total / (v.j * 25), base = v.j * (1 + 1 / 12 + 0.066 + 0.066 * (1 - tasa));
      return salida('Indemnización', base * k, [['Jornales que corresponden', k, 'num'], ['Jornal con sus partes', base]], [`Te corresponden ${k} jornales: <strong>${$f(base * k)}</strong>.`, 'Aparte te deben los días trabajados, la licencia no gozada, el salario vacacional y el aguinaldo.']);
    },
    claves: [/despid.*jornal|jornaler/], desdeTexto: h => ({ j: primero(h) })
  });

  T({
    id: 'despido-embarazo', prioridad: 40, titulo: 'Despido por embarazo o maternidad', corto: 'Seis mensualidades además del despido común.',
    desc: 'Si te despiden por estar embarazada o al volver de la licencia, la ley suma seis meses de sueldo a la indemnización común.',
    fuentes: [F.materno, F.despido], ayuda: 'La indemnización especial son seis meses de sueldo, que se suman a la indemnización común de hasta seis mensualidades. Muestra una estimación: el juez puede discutir cada caso.',
    campos: [sal(45000), num('a', 'Años trabajados, contando la fracción', 2, 'años'), famCampo()],
    calcular(v) {
      if (falta(v)) return falta(v);
      const a = Math.ceil(pos(v.a)); if (!a) return error('Poné por lo menos un año: la fracción cuenta entera.');
      const dl = diasLicencia(a) / 12, base = v.sal * (13 / 12) + v.sal / 30 * dl + vacacional(v.sal, v.fam, dl), m = Math.min(6, a);
      return salida('Total de indemnizaciones', base * m + v.sal * 6, [[`Despido común (${m} ${m === 1 ? 'mensualidad' : 'mensualidades'})`, base * m], ['Indemnización especial (6 sueldos)', v.sal * 6]], `Te corresponderían <strong>${$f(base * m + v.sal * 6)}</strong>, más la liquidación final. Consultá en el MTSS antes de firmar.`);
    },
    claves: [/despid.*(embaraz|matern)|embarazada/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'horas-extra', prioridad: 11, titulo: 'Calculadora de horas extra', corto: 'Al doble en días hábiles, 2,5 veces en descanso.',
    desc: 'Calculá cuánto te tienen que pagar por las horas extra en días comunes, en tu día de descanso y en feriados.',
    fuentes: [F.extras], ayuda: 'En día hábil la hora extra se paga con 100 % de recargo. En descanso semanal o feriado no laborable, con 150 %. El máximo es de 8 horas extra por semana. Si trabajás tu día libre, las horas de la jornada común van al doble y solo el exceso a 2,5. El valor de la hora es el sueldo dividido 30 y después dividido por las horas de cada día, contando seis días por semana.',
    campos: [sal(50000), num('h', 'Horas de trabajo por semana', 44, 'horas'), num('e', 'Horas extra en días hábiles', 10, 'horas'), num('f', 'Horas extra en descanso o feriado', 0, 'horas', 'Solo las que pasan de tu jornada común.')],
    calcular(v) {
      if (falta(v)) return falta(v); if (!(v.h > 0)) return error('Poné tus horas semanales.');
      const h = v.sal / (v.h * 5), a = pos(v.e) * h * 2, b = pos(v.f) * h * 2.5;
      return salida('Horas extra, nominal', a + b, [['Valor de tu hora', h], ['Hora extra en día hábil', h * 2], ['Hora extra en descanso o feriado', h * 2.5], ['En días hábiles', a], ['En descanso o feriado', b]], [`Te corresponden <strong>${$f(a + b)}</strong> nominales, que pagan BPS e IRPF y suman para el aguinaldo.`, v.h > 48 ? 'Más de 48 horas por semana supera el límite legal: el exceso son horas extra.' : '']);
    },
    claves: [/horas? extras?/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'feriado-trabajado', prioridad: 24, titulo: 'Feriado o descanso trabajado', corto: 'Cuánto se cobra por trabajar un feriado pago.',
    desc: 'Mirá cuánto te suma trabajar el 1 de enero, el 1 de mayo, el 18 de julio, el 25 de agosto, el 25 de diciembre o tu día libre.',
    fuentes: [{ t: 'MTSS: feriados', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/feriados' }],
    ayuda: 'Los cinco feriados pagos se cobran aunque no trabajes. Si trabajás, se paga el doble: un mensual recibe un jornal más además del sueldo. Lo mismo vale para el descanso semanal trabajado.',
    campos: [op('t', '¿Cómo cobrás?', 'm', [['m', 'Por mes'], ['j', 'Por jornal']]), din('x', 'Sueldo nominal o jornal', 50000), num('d', 'Días trabajados', 1, 'días')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí tu sueldo o jornal.');
      const j = v.t === 'm' ? v.x / 30 : v.x, d = pos(v.d), x = j * d * (v.t === 'm' ? 1 : 2);
      return salida(v.t === 'm' ? 'Extra sobre tu sueldo' : 'Total por esos días', x, [['Valor del jornal', j], ['Días trabajados', d, 'num']], v.t === 'm' ? `Cobrás <strong>${$f(x)}</strong> más, además de tu sueldo del mes.` : `Cada día se paga doble: <strong>${$f(x)}</strong> en total.`);
    },
    claves: [/(feriado|descanso|domingo) trabajad|trabaj.*(feriado|1 de mayo)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 25, titulo: 'Compensación por trabajo nocturno', corto: 'El 20 % por trabajar entre las 22 y las 6.',
    desc: 'Si trabajás más de cinco horas seguidas entre las 22 y las 6, te corresponde 20 % más por esas horas. Calculá cuánto es al mes.',
    fuentes: [F_NOCTURNO], ayuda: 'La Ley 19.313 fija una sobretasa de 20 %, o su equivalente en menos horas, para quien trabaja más de cinco horas consecutivas entre las 22 y las 6. Tu convenio puede fijar más.',
    campos: [sal(45000), num('h', 'Horas de trabajo por semana', 44, 'horas'), num('hn', 'Horas nocturnas por noche', 8, 'horas'), num('d', 'Noches trabajadas en el mes', 22, 'noches'), pct('t', 'Compensación', 20)],
    calcular(v) {
      if (falta(v)) return falta(v); if (!(v.h > 0)) return error('Poné tus horas semanales.');
      if (pos(v.hn) <= 5) return salida('Compensación del mes', 0, [], 'La ley pide más de cinco horas seguidas entre las 22 y las 6. Revisá igual tu convenio, que puede dar más.');
      const h = v.sal / (v.h * 5), x = h * Math.min(8, v.hn) * pos(v.d) * pos(v.t) / 100;
      return salida('Compensación del mes', x, [['Valor de tu hora', h], ['Horas nocturnas', Math.min(8, v.hn) * pos(v.d), 'num'], ['Sueldo con nocturnidad', v.sal + x]], `Te corresponden <strong>${$f(x)}</strong> nominales más por mes. También suman para el aguinaldo y la licencia.`);
    },
    claves: [/nocturn|turno noche/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'seguro-de-paro', prioridad: 11, titulo: 'Calculadora de seguro de paro', corto: 'Lo que cobrás cada uno de los seis meses.',
    desc: 'Estimá el subsidio por desempleo del BPS mes a mes si te despidieron, con los topes de 2026 y el suplemento por familia.',
    fuentes: [F_PARO, F.valores], ayuda: 'Para despidos, el mensual cobra 66 % del promedio de los últimos seis meses el primer mes y baja hasta 40 % en el sexto. Cada mes tiene un tope. Con familia a cargo se suma 20 %. Si cobrás por mes, hacen falta seis meses registrados en los últimos 12. Hay que pedirlo dentro de los 30 días. Topes de 2026.',
    campos: [din('sal', 'Sueldo nominal promedio de los últimos 6 meses', 55000), siNo('fam', '¿Tenés familia a cargo?', 'no', 'Cónyuge o concubino, hijos menores de 21 o familiares con incapacidad.'), siNo('may', '¿Tenés 50 años o más?')],
    calcular(v) {
      if (falta(v)) return falta(v);
      const k = v.fam === 'si' ? 1.2 : 1, m = D.paro.map(([p, t]) => Math.min(v.sal * p / 100, t) * k), t = m.reduce((a, b) => a + b, 0);
      return salida('Primer mes', m[0], [...m.slice(1).map((x, i) => [`Mes ${i + 2} (${D.paro[i + 1][0]} %)`, x]), ['Total de los seis meses', t]], [`Empezás cobrando <strong>${$f(m[0])}</strong> y terminás en ${$f(m[5])}, antes de descuentos.`, v.may === 'si' ? 'Con 50 años o más podés cobrar seis meses adicionales.' : '', 'Si te suspendieron o te redujeron el horario, la cuenta es distinta.']);
    },
    claves: [/seguro de (paro|desempleo)|desempleo|subsidio por desempleo/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'subsidio-enfermedad', prioridad: 22, titulo: 'Subsidio por enfermedad', corto: 'El 70 % del sueldo desde el cuarto día.',
    desc: 'Calculá cuánto te paga el BPS cuando estás certificado y cuánto sueldo perdés en esos días.',
    fuentes: [F_ENF, F.valores], ayuda: `El BPS paga 70 % del sueldo desde el cuarto día de certificación, con un tope mensual de ${$f(D.topeEnfermedad)} en 2026. Si te internan, desde el primer día. Muchos convenios completan la diferencia.`,
    campos: [sal(55000), num('d', 'Días de certificación', 15, 'días'), siNo('int', '¿Estás internado?')],
    calcular(v) {
      if (falta(v)) return falta(v);
      const d = pos(v.d), p = v.int === 'si' ? d : pos(d - 3), x = Math.min(v.sal * 0.7, D.topeEnfermedad) / 30 * p, s = v.sal / 30 * d;
      return salida('Subsidio', x, [['Días que paga el BPS', p, 'num'], ['Sueldo normal de esos días', s], ['Diferencia', x - s]], `Por ${n(d)} días el BPS te paga cerca de <strong>${$f(x)}</strong>. Preguntá si tu convenio cubre los primeros tres días o completa el resto.`);
    },
    claves: [/enferm|certificad|certificacion|parte medico/], desdeTexto: h => ({ sal: primero(h), d: h.dias })
  });

  T({
    id: 'licencia-maternal', prioridad: 26, titulo: 'Licencia maternal y medio horario', corto: 'Fechas, subsidio y medio horario.',
    desc: 'Con tu fecha probable de parto, mirá cuándo empieza y termina la licencia, cuánto paga el BPS y hasta cuándo podés pedir medio horario.',
    fuentes: [F.materno, { t: 'BPS: subsidio por maternidad', url: 'https://www.bps.gub.uy/4804/subsidio-por-maternidad.html' }], ayuda: 'Son 14 semanas: seis antes del parto y ocho después. El BPS paga el promedio de los últimos seis meses, más la parte de aguinaldo, licencia y salario vacacional. Después, uno de los dos padres puede trabajar medio horario hasta que el bebé cumpla seis meses.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-20'), din('sal', 'Sueldo nominal promedio de los últimos 6 meses', 55000)],
    calcular(v) {
      const p = parse(v.p); if (!p) return error('Elegí la fecha probable de parto.'); if (falta(v)) return falta(v);
      const m = Math.max(v.sal, 2 * D.bpc), x = m / 30 * 98, fin = mas(p, 56), seis = new Date(p.getFullYear(), p.getMonth() + 6, p.getDate());
      return salida('Subsidio por las 14 semanas', x, [['Empieza', fecha(mas(p, -42)), 'texto'], ['Termina', fecha(fin), 'texto'], ['Medio horario hasta', fecha(seis), 'texto'], ['Por mes', m]], [`El BPS paga cerca de <strong>${$f(x)}</strong>, más las partes de aguinaldo, licencia y salario vacacional.`, 'En el medio horario trabajás la mitad de la jornada y el BPS paga la otra mitad.']);
    },
    claves: [/matern|embarazo|medio horario|lactancia/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'licencia-paternal', prioridad: 27, titulo: 'Licencia por paternidad', corto: '20 días: 3 los paga la empresa y 17 el BPS.',
    desc: 'Calculá hasta qué día podés estar con tu bebé y quién paga cada parte.',
    fuentes: [F.materno], ayuda: 'Desde 2026 son 20 días corridos en la actividad privada: los primeros tres los paga el empleador y los otros 17, el BPS.',
    campos: [dt('p', 'Fecha de nacimiento', '2027-03-10'), sal(55000)],
    calcular(v) {
      const p = parse(v.p); if (!p) return error('Elegí la fecha de nacimiento.'); if (falta(v)) return falta(v);
      const j = v.sal / 30;
      return salida('Último día de licencia', fecha(mas(p, 19)), [['Paga la empresa (3 días)', j * 3], ['Paga el BPS (17 días)', j * 17]], `Si empezás el día del nacimiento, volvés al trabajo después del <strong>${fecha(mas(p, 19))}</strong>.`, { f: 'texto' });
    },
    claves: [/patern|(licencia|dias).*(padre|papa)\b/]
  });

  T({
    id: 'salario-minimo', prioridad: 10, titulo: 'Salario mínimo en Uruguay 2027', corto: 'Por mes, por día y por hora.',
    desc: `El salario mínimo nacional es ${$f(D.sm)} desde el 1 de enero de 2027. Mirá cuánto es por hora, por jornal y para media jornada.`,
    fuentes: [F.sm], ayuda: `Sube a ${$f(D.sm)} el 1 de enero y a ${$f(D.smJulio)} el 1 de julio de 2027. El jornal es el mensual dividido 25 y la hora, dividido 200. Tu Consejo de Salarios casi siempre fija un mínimo mayor.`,
    campos: [op('f', '¿Desde cuándo?', 'ene', [['dic', 'Hasta diciembre de 2026'], ['ene', 'Enero de 2027'], ['jul', 'Julio de 2027']]), num('h', 'Horas de trabajo por mes', 200, 'horas', 'Jornada completa: 200.')],
    calcular(v) {
      const s = { dic: D.smViejo, ene: D.sm, jul: D.smJulio }[v.f], h = pos(v.h), x = s / 200 * Math.min(h, 200), l = liquido(x || 1, 'n').liquido;
      return salida('Mínimo nominal por mes', x, [['Jornada completa', s], ['Por jornal', s / 25], ['Por hora', s / 200], ['Líquido, sin familia a cargo', l]], `Por ${n(h)} horas al mes no te pueden pagar menos de <strong>${$f(x)}</strong> nominales.`);
    },
    claves: [/salario minimo|sueldo minimo|\bsmn\b/]
  });

  T({
    id: 'valor-hora', prioridad: 28, titulo: 'Cuánto vale tu hora y tu jornal', corto: 'De sueldo mensual a hora y día.',
    desc: 'Pasá tu sueldo mensual a jornal y a hora, en nominal y en líquido.',
    fuentes: [F.extras], ayuda: 'El jornal de un mensual es el sueldo dividido 30. La hora sale de repartir ese jornal en las horas de tu semana, contando seis días.',
    campos: [sal(50000), num('h', 'Horas de trabajo por semana', 44, 'horas'), famCampo()],
    calcular(v) {
      if (falta(v)) return falta(v); if (!(v.h > 0)) return error('Poné tus horas semanales.');
      const h = v.sal / (v.h * 5), l = liquido(v.sal, v.fam).liquido, real = l * 12 / (v.h * 52);
      return salida('Tu hora nominal', h, [['Jornal nominal', v.sal / 30], ['Sueldo líquido', l], ['Líquido por hora trabajada', real]], `Tu hora vale <strong>${$f(h)}</strong> nominales. Por cada hora que trabajás de verdad te quedan ${$f(real)} en la mano.`);
    },
    claves: [/(valor|precio).*(hora|jornal)|vale (mi|tu) hora|por hora/], desdeTexto: h => ({ sal: primero(h) })
  });

  /* Aportes patronales de industria y comercio: 7,5 % jubilatorio, 5 % FONASA, 0,1 % FRL y 0,025 % de garantía de créditos */
  const PATRONAL = 0.12625;
  const complemento = (s, fam) => pos(({ n: 1, h: 2, c: 2, ch: 3 })[fam] * D.cuotaMutual - s * 0.08);
  T({
    id: 'costo-empleado', prioridad: 13, titulo: 'Cuánto cuesta un empleado', corto: 'Sueldo, aportes, aguinaldo y licencia.',
    desc: 'Mirá el costo real de contratar: aportes patronales, aguinaldo, salario vacacional y seguro de accidentes.',
    fuentes: [F.aportes, F.valores], ayuda: `La empresa paga 7,5 % de aporte jubilatorio, 5 % de FONASA, 0,1 % de FRL y 0,025 % del fondo de garantía. Si el 8 % del sueldo no cubre la cuota mutual (${$f(D.cuotaMutual)} por persona), paga la diferencia. El seguro del BSE depende del riesgo de la actividad.`,
    campos: [sal(45000), famCampo('Lo declara el trabajador.'), pct('bse', 'Seguro de accidentes (BSE)', 2.5, 'Está en tu póliza.'), siNo('ap', '¿Exonerás aporte jubilatorio patronal?', 'no', 'Por ejemplo, algunos rubros o contrataciones promovidas.')],
    calcular(v) {
      if (falta(v)) return falta(v);
      const t = PATRONAL - (v.ap === 'si' ? 0.075 : 0), ccm = complemento(v.sal, v.fam), pat = v.sal * t + ccm, ag = v.sal / 12 * (1 + t), sv = vacacional(v.sal, v.fam, 20) / 12, b = v.sal * pos(v.bse) / 100, tot = v.sal + pat + ag + sv + b;
      return salida('Costo por mes', tot, [['Sueldo nominal', v.sal], ['Aportes patronales', pat], ccm && ['De ahí, complemento de cuota mutual', ccm], ['Aguinaldo, parte del mes', ag], ['Salario vacacional, parte del mes', sv], ['Seguro del BSE', b], ['Costo por año', tot * 12]],
        [`Un sueldo de ${$f(v.sal)} le cuesta a la empresa <strong>${$f(tot)}</strong> por mes, ${n((tot / v.sal - 1) * 100, 1)} % más.`, 'Los 20 días de licencia ya están dentro de los 12 sueldos, pero vas a necesitar cubrir ese puesto.'],
        { barra: [['Sueldo', v.sal, COR.a], ['Aportes y seguro', pat + b, COR.b], ['Aguinaldo y vacacional', ag + sv, COR.c]] });
    },
    claves: [/(costo|cuesta).*(empleado|trabajador|contratar)|aportes? patronal/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'trabajo-domestico', prioridad: 15, titulo: 'Trabajo doméstico: sueldo y BPS', corto: 'Mínimo por hora y aportes de quien contrata.',
    desc: 'Calculá el sueldo mínimo del servicio doméstico por horas, la antigüedad y lo que se paga al BPS.',
    fuentes: [F.aportes, { t: 'MTSS: Grupo 21, servicio doméstico', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/comunicacion/noticias/desde-1o-julio-entran-vigor-nuevas-categorias-para-trabajo-domestico' }],
    ayuda: 'Los mínimos son los del Grupo 21 desde el 1 de enero de 2027 (los de julio de 2026 más 3,5 %). La antigüedad suma 0,5 % por año, con máximo de 5 %. El cálculo usa la hora, para jornadas menores a la completa.',
    campos: [op('c', 'Tarea', 'general', [['general', 'Limpieza general'], ['cocina', 'Cocina'], ['cuidados', 'Cuidado de personas']]), num('h', 'Horas por semana', 20, 'horas'), din('hora', 'Pago por hora, si es mayor al mínimo', 0), ant(2), famCampo('Lo declara quien trabaja.')],
    calcular(v) {
      if (!(v.h > 0)) return error('Poné las horas por semana.');
      const min = Math.round(D.domestico[v.c][1] * (1 + D.domestico.suba / 100)) * (1 + Math.min(5, entero(v.ant) * 0.5) / 100), h = Math.max(min, pos(v.hora)), s = h * v.h * 52 / 12, ap = aportes(s, v.fam), ccm = complemento(s, v.fam), pat = s * (PATRONAL + 0.0187) + ccm;
      return salida('Sueldo nominal por mes', s, [['Mínimo por hora con antigüedad', min], ['Líquido para quien trabaja', s - ap.total], ['Aportes que se descuentan', ap.total], ['Aportes de quien contrata', pat], ['Factura del BPS', ap.total + pat], ['Costo total por mes', s + pat]],
        [`Por ${n(v.h)} horas semanales corresponden <strong>${$f(s)}</strong> nominales. Vas a pagar ${$f(s - ap.total)} en mano y ${$f(ap.total + pat)} al BPS.`, 'Aparte van el aguinaldo, la licencia y el salario vacacional. El 19 de agosto es feriado pago para el sector.']);
    },
    claves: [/domestic|empleada|limpiadora|ninera/]
  });

  T({
    id: 'aumento-sueldo', prioridad: 29, titulo: 'Aumento de sueldo', corto: 'Lo que queda en la mano y si le gana a la inflación.',
    desc: 'Calculá tu sueldo nuevo, cuánto del aumento llega a tu bolsillo y si alcanzó para no perder contra la inflación.',
    fuentes: [F.irpf, { t: 'INE: índice de precios al consumo', url: 'https://www.gub.uy/instituto-nacional-estadistica/tematica/ipc' }], ayuda: `Compara el sueldo líquido de antes y el de después. La inflación viene cargada con la de los 12 meses hasta noviembre de 2026 (${n(D.inflacion)} %). ${notaBPC}`,
    campos: [sal(50000), pct('a', 'Aumento', 6), pct('inf', 'Inflación desde el último aumento', D.inflacion), famCampo()],
    calcular(v) {
      if (falta(v)) return falta(v);
      const s = v.sal * (1 + v.a / 100), l0 = liquido(v.sal, v.fam).liquido, l1 = liquido(s, v.fam).liquido, real = ((l1 / l0) / (1 + v.inf / 100) - 1) * 100;
      return salida('Aumento en la mano', l1 - l0, [['Nominal nuevo', s], ['Líquido de antes', l0], ['Líquido nuevo', l1], ['Poder de compra', real, 'pct']], `Tu líquido sube <strong>${$f(l1 - l0)}</strong> por mes. Contra la inflación, ${real >= 0 ? `ganás ${n(real, 1)} %` : `perdés ${n(-real, 1)} %`}.`);
    },
    claves: [/aumento.*(sueldo|salari)|me aumentaron|consejo de salarios/], desdeTexto: h => ({ sal: primero(h), a: h.pct })
  });

  T({
    id: 'retencion-sueldo', prioridad: 41, titulo: 'Cuánto te pueden retener del sueldo', corto: 'La parte del sueldo que nadie puede tocar.',
    desc: 'La ley protege una parte de tu sueldo aunque tengas cuotas, garantía de alquiler o cooperativas. Mirá cuánto margen queda.',
    fuentes: [{ t: 'Ley 17.829: retenciones sobre salarios', url: 'https://www.impo.com.uy/bases/leyes/17829-2004' }], ayuda: 'Después de los descuentos legales te tiene que quedar al menos 35 % del nominal. Baja a 30 % para la garantía de alquiler y algunos descuentos de cooperativas.',
    campos: [sal(50000), famCampo(), hijos(), din('ret', 'Retenciones que ya tenés', 8000)],
    calcular(v) {
      if (falta(v)) return falta(v);
      const l = liquido(v.sal, v.fam, entero(v.hijos)).liquido, m = pos(l - v.sal * 0.35), q = pos(m - pos(v.ret));
      return salida('Margen para nuevas retenciones', q, [['Sueldo después de BPS e IRPF', l], ['Mínimo que te tiene que quedar (35 %)', v.sal * 0.35], ['Máximo a retener', m], ['Ya retenido', 0 - pos(v.ret)]], [q ? `Todavía podrían descontarte hasta <strong>${$f(q)}</strong> por mes.` : 'Ya no hay margen para otra retención.', `Para garantía de alquiler el piso es 30 %: ${$f(v.sal * 0.3)}.`]);
    },
    claves: [/retencion|(me|te) pueden (descontar|retener)|embarg/], desdeTexto: h => ({ sal: primero(h) })
  });

  Object.assign(U, { complemento, PATRONAL });
})();
