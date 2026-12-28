/* México: trabajo y nómina */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.mx.util;
  const { $f, n, D, F, isrMes, SM_MES, subsidioMax, vacaciones, factorSDI, obrero, patronal, neto, isrExtra, entero, pos, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const sal = (v = 12000, nota = 'Antes de impuestos y descuentos.') => din('sal', 'Sueldo mensual bruto', v, nota);
  const PER = [['30', 'Mensual'], ['15', 'Quincenal'], ['7', 'Semanal']];
  const aMes = (x, p) => p === '7' ? x / 7 * 30.4 : p === '15' ? x * 2 : x;
  const deMes = (x, p) => p === '7' ? x / 30.4 * 7 : p === '15' ? x / 2 : x;
  const primero = h => h.montos[0];
  const notaISR = 'La tarifa del ISR es la del Anexo 8 vigente. Solo cambia cuando la inflación acumulada pasa de 10%, algo que no ocurrió para 2027.';
  const notaUMA = `Usa la UMA de ${$f(D.uma)} por día. El INEGI publica la nueva en enero y rige desde el 1 de febrero de 2027.`;
  const aniosEntre = (a, b) => dias(a, b) / 365.25;

  T({
    id: 'sueldo-neto', prioridad: 9, titulo: 'Calculadora de sueldo neto', corto: 'Cuánto te queda después del ISR y el IMSS.',
    desc: 'Escribe tu sueldo bruto mensual, quincenal o semanal y mira cuánto te descuentan de ISR y de IMSS, si te toca subsidio para el empleo y cuánto recibes.',
    fuentes: [F.isr, F.subsidio, F.imss],
    ayuda: `Al sueldo se le resta la cuota del IMSS (cerca de 2.4% del salario base, algo más si ganas más de 3 UMA) y el ISR de la tarifa mensual. Si ganas hasta ${$f(D.subsidio.tope)} al mes, el subsidio baja el ISR hasta ${$f(subsidioMax)}. El salario mínimo no paga ISR ni cuota del IMSS. ${notaISR}`,
    campos: [din('sal', 'Sueldo bruto', 15000), op('per', '¿Cada cuánto lo recibes?', '30', PER), din('otros', 'Otros descuentos en el mismo periodo', 0, 'Infonavit, fondo de ahorro, caja, pensión…')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo bruto.');
      const p = v.per, r = neto(aMes(v.sal, p)), o = pos(v.otros), q = x => deMes(x, p), queda = q(r.neto) - o;
      return salida('Recibes', queda, [['Sueldo bruto', v.sal], ['ISR según la tarifa', 0 - q(r.tabla)], r.subsidio && ['Subsidio para el empleo', q(r.subsidio)], ['Cuota del IMSS', 0 - q(r.imss)], o && ['Otros descuentos', -o]],
        [`De ${$f(v.sal)} te quedan <strong>${$f(queda)}</strong>, el ${n(queda / v.sal * 100, 1)}%.`, r.minimo ? 'Con un salario mínimo no te pueden descontar ISR ni la cuota del IMSS: esa cuota la paga el patrón.' : r.subsidio ? `El subsidio te ahorra ${$f(q(r.subsidio))} de impuesto.` : `Por cada $100 más que ganes, unos $${n(r.tasa, 1)} se van en ISR.`],
        { barra: [['Recibes', queda, COR.a], ['ISR', q(r.isr), COR.b], ['IMSS', q(r.imss), COR.c]] });
    },
    claves: [/sueldo (neto|libre)|cuanto me (queda|toca|descuentan)|salario neto|si gano|gano \d/], desdeTexto: h => ({ sal: primero(h), per: /quincen/.test(h.texto) ? '15' : /seman/.test(h.texto) ? '7' : '30' })
  });

  T({
    id: 'sueldo-bruto', prioridad: 10, titulo: 'De sueldo neto a bruto', corto: 'Qué sueldo pedir para recibir lo que quieres.',
    desc: 'Di cuánto quieres recibir al mes y calculamos el sueldo bruto que tienes que negociar, ya con ISR e IMSS.',
    fuentes: [F.isr, F.subsidio, F.imss], ayuda: `Busca el sueldo bruto que, después del ISR y del IMSS, deja el neto que pediste. Supone las prestaciones mínimas de ley. ${notaISR}`,
    campos: [din('net', 'Sueldo neto que quieres al mes', 15000)],
    calcular(v) {
      if (!(v.net > 0)) return error('Escribe cuánto quieres recibir.');
      if (v.net < SM_MES) return error(`Un sueldo de jornada completa no puede ser menor al mínimo: ${$f(SM_MES)} al mes.`);
      let a = v.net, b = v.net * 2; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (neto(m).neto < v.net) a = m; else b = m; }
      const r = neto(b); return salida('Sueldo bruto a negociar', b, [['ISR', 0 - r.isr], ['IMSS', 0 - r.imss], ['Sueldo neto', r.neto]], `Para recibir ${$f(v.net)} pide <strong>${$f(b)}</strong> brutos. La diferencia de ${$f(b - v.net)} es ISR e IMSS.`);
    },
    claves: [/neto a bruto|sueldo bruto|quiero (recibir|ganar)|libres/], desdeTexto: h => ({ net: primero(h) })
  });

  T({
    id: 'isr-sueldo', prioridad: 7, titulo: 'ISR del sueldo paso a paso', corto: 'Tu renglón de la tarifa, la cuota fija y el excedente.',
    desc: 'Mira cómo se calcula el ISR de tu nómina: en qué renglón de la tarifa caes, qué parte es cuota fija y qué parte es porcentaje.',
    fuentes: [F.isr, F.subsidio], ayuda: `ISR = cuota fija + (sueldo − límite inferior) × porcentaje. Después se resta el subsidio para el empleo si ganas hasta ${$f(D.subsidio.tope)} al mes. ${notaISR}`,
    campos: [sal(20000)],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      if (v.sal <= SM_MES + 1) return salida('ISR del mes', 0, [], 'El salario mínimo no tiene retención de ISR.');
      const r = D.isrMes.filter(x => v.sal >= x[0]).pop(), m = neto(v.sal);
      return salida('ISR del mes', m.isr, [['Límite inferior de tu renglón', r[0]], ['Excedente', v.sal - r[0]], [`Excedente × ${n(r[2])}%`, (v.sal - r[0]) * r[2] / 100], ['Cuota fija', r[1]], m.subsidio && ['Subsidio para el empleo', -m.subsidio], ['Tasa real sobre tu sueldo', m.isr / v.sal * 100, 'pct']],
        [`Te retienen <strong>${$f(m.isr)}</strong>, el ${n(m.isr / v.sal * 100, 1)}% de tu sueldo.`, `El ${n(r[2])}% se cobra solo sobre lo que pasa de ${$f(r[0])}, no sobre todo.`]);
    },
    claves: [/\bisr\b.*(sueldo|nomina)|impuesto (de|del|sobre) (mi )?(sueldo|nomina)|\bisr\b/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'subsidio-empleo', prioridad: 9, titulo: 'Subsidio para el empleo', corto: 'Si te toca y cuánto baja tu ISR.',
    desc: 'Revisa si por tu sueldo te corresponde el subsidio para el empleo y cuánto te ahorra de ISR cada mes.',
    fuentes: [F.subsidio, F.isr], ayuda: `El subsidio es de hasta 15.02% de la UMA mensual (${$f(subsidioMax)}) para quien gana hasta ${$f(D.subsidio.tope)} al mes. Se resta del ISR y no se paga en efectivo. Son las cifras del último decreto publicado: hasta el 28 de diciembre de 2026 no encontramos uno nuevo para 2027.`,
    campos: [sal(11200)],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      const r = neto(v.sal);
      if (r.minimo) return salida('Subsidio aplicado', 0, [], 'Con el salario mínimo no pagas ISR, así que no hay impuesto que subsidiar.');
      if (v.sal > D.subsidio.tope) return salida('Subsidio aplicado', 0, [['Tope de ingresos', D.subsidio.tope], ['Tu sueldo', v.sal]], `<strong>No te toca</strong>: ganas ${$f(v.sal - D.subsidio.tope)} más que el tope mensual.`);
      return salida('Subsidio aplicado', r.subsidio, [['ISR sin subsidio', r.tabla], ['ISR que te retienen', r.isr], ['Ahorro en el año', r.subsidio * 12]], `Tu ISR baja de ${$f(r.tabla)} a <strong>${$f(r.isr)}</strong> al mes.`);
    },
    claves: [/subsidio/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'aguinaldo', prioridad: 10, titulo: 'Calculadora de aguinaldo', corto: 'Completo o proporcional, con el ISR.',
    desc: 'Calcula tu aguinaldo completo o proporcional a los días que trabajaste, cuánto está exento y cuánto recibes después de impuestos.',
    fuentes: [F.lft, F.isr], ayuda: `Aguinaldo = sueldo diario × días de aguinaldo × días trabajados ÷ 365. La ley pide 15 días como mínimo. Están exentas 30 UMA (${$f(30 * D.uma)}). El ISR del resto se estima con el artículo 174 del Reglamento; tu empresa puede usar otro método y ajustarlo en la declaración anual. ${notaUMA}`,
    campos: [sal(), num('ag', 'Días de aguinaldo que da tu empresa', 15, 'días'), num('tr', 'Días trabajados en el año', 365, 'días')],
    calcular(v) {
      const t = Math.min(365, entero(v.tr)); if (!(v.sal > 0) || !t || !(v.ag > 0)) return error('Completa sueldo, días de aguinaldo y días trabajados.');
      const b = v.sal / 30 * v.ag * t / 365, ex = Math.min(b, 30 * D.uma), i = isrExtra(b - ex, v.sal);
      return salida('Recibes de aguinaldo', b - i, [['Aguinaldo bruto', b], ['Parte exenta', ex], ['Parte que paga ISR', b - ex], ['ISR estimado', 0 - i]],
        [`Te corresponden ${n(v.ag * t / 365)} días de sueldo: <strong>${$f(b)}</strong> brutos y ${$f(b - i)} netos.`, v.ag < 15 ? 'Ojo: la ley obliga a pagar por lo menos 15 días por año completo.' : 'Se paga antes del 20 de diciembre.'], { barra: [['Recibes', b - i, COR.a], ['ISR', i, COR.b]] });
    },
    claves: [/aguinaldo/], desdeTexto: h => ({ sal: primero(h), ag: h.dias || undefined })
  });

  T({
    id: 'vacaciones', prioridad: 9, titulo: 'Vacaciones y prima vacacional', corto: 'Cuántos días te tocan y cuánto te pagan de prima.',
    desc: 'Calcula tus días de vacaciones según los años que llevas en la empresa y la prima vacacional que te corresponde.',
    fuentes: [F.lft, F.isr], ayuda: `Desde 2023: 12 días al cumplir el primer año, dos más por año hasta 20 y, a partir del sexto, dos más cada cinco años. La prima es de 25% del sueldo de esos días, por lo menos. Están exentas 15 UMA (${$f(15 * D.uma)}). ${notaUMA}`,
    campos: [sal(), num('anios', 'Años cumplidos en la empresa', 3, 'años'), pct('prima', 'Prima vacacional', 25)],
    calcular(v) {
      const a = entero(v.anios); if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      if (a < 1) return error('Las vacaciones se ganan al cumplir el primer año. Si sales antes, te pagan la parte proporcional: usa la calculadora de finiquito.');
      const d = vacaciones(a), pag = v.sal / 30 * d, p = pag * pos(v.prima) / 100, i = isrExtra(p - Math.min(p, 15 * D.uma), v.sal);
      return salida('Días de vacaciones', d, [['Sueldo de esos días', pag], ['Prima vacacional', p], i > 0 && ['ISR de la prima', -i], ['Prima que recibes', p - i], ['Días que te tocarán el próximo año', vacaciones(a + 1), 'entero']], [`Con ${a} año${a > 1 ? 's' : ''} te tocan <strong>${d} días</strong> pagados y una prima de <strong>${$f(p)}</strong>.`, v.prima < 25 ? 'La prima no puede ser menor a 25%.' : ''], { f: 'entero', u: 'días' });
    },
    claves: [/vacacion/], desdeTexto: h => ({ sal: primero(h), anios: h.anios || undefined })
  });

  function base(v) { const a = parse(v.ini), b = parse(v.fin); if (!(v.sal > 0) || !a || !b || b <= a) return null; const anios = aniosEntre(a, b), sd = v.sal / 30, ini = new Date(b.getFullYear(), 0, 1), enAnio = dias(a > ini ? a : ini, b) + 1; let an = new Date(b.getFullYear(), a.getMonth(), a.getDate()); if (an > b) an = new Date(b.getFullYear() - 1, a.getMonth(), a.getDate()); const comp = an.getFullYear() - a.getFullYear();
    const vac = vacaciones(comp + 1) * dias(an, b) / 365 + pos(v.pend), ag = sd * pos(v.ag) * Math.min(365, enAnio) / 365, pv = sd * vac; return { anios, comp, sd, diasSal: sd * pos(v.dsal), ag, vac, pv, prima: pv * 0.25 }; }
  const antig = b => Math.min(b.sd, 2 * D.sm) * 12 * b.anios;
  const camposSalida = [sal(14000), dt('ini', 'Fecha de ingreso', '2021-03-01'), dt('fin', 'Último día de trabajo', '2027-01-15'), num('dsal', 'Días trabajados sin pagar', 15, 'días'), num('pend', 'Vacaciones pendientes de años anteriores', 0, 'días'), num('ag', 'Días de aguinaldo de tu empresa', 15, 'días')];

  T({
    id: 'finiquito', prioridad: 9, titulo: 'Calculadora de finiquito por renuncia', corto: 'Lo que te deben pagar al renunciar o terminar contrato.',
    desc: 'Calcula tu finiquito: días trabajados, aguinaldo proporcional, vacaciones y prima vacacional, más la prima de antigüedad si llevas 15 años o más.',
    fuentes: [F.lft, F.sm], ayuda: `Suma los días sin pagar, el aguinaldo proporcional del año, las vacaciones proporcionales y 25% de prima. Si renuncias con 15 años o más, también la prima de antigüedad: 12 días por año, con un tope de dos salarios mínimos por día (${$f(2 * D.sm)}). Los montos son antes de impuestos.`,
    campos: camposSalida,
    calcular(v) {
      const b = base(v); if (!b) return error('Revisa el sueldo y las fechas.');
      const pa = b.anios >= 15 ? antig(b) : 0, t = b.diasSal + b.ag + b.pv + b.prima + pa;
      return salida('Finiquito antes de impuestos', t, [['Días trabajados', b.diasSal], ['Aguinaldo proporcional', b.ag], [`Vacaciones (${n(b.vac, 1)} días)`, b.pv], ['Prima vacacional', b.prima], pa && ['Prima de antigüedad', pa]],
        [`Te corresponden unos <strong>${$f(t)}</strong> por ${n(b.anios, 1)} años de trabajo.`, pa ? '' : 'La prima de antigüedad por renuncia se paga desde los 15 años.', 'Si te despidieron sin causa, te toca más: usa la calculadora de liquidación.']);
    },
    claves: [/finiquito|renunci/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'liquidacion', prioridad: 10, titulo: 'Liquidación por despido injustificado', corto: 'Tres meses, prima de antigüedad y finiquito.',
    desc: 'Calcula la indemnización por despido sin causa: tres meses de salario, prima de antigüedad, finiquito y, si corresponde, 20 días por año.',
    fuentes: [F.lft, F.sm], ayuda: `Los tres meses y los 20 días por año se pagan con el salario diario integrado. La prima de antigüedad son 12 días por año, con tope de ${$f(2 * D.sm)} por día. Los 20 días por año no son automáticos: proceden, por ejemplo, cuando el patrón se niega a reinstalarte. Los montos son antes de impuestos y no incluyen salarios caídos.`,
    campos: [...camposSalida, siNo('veinte', '¿Sumar 20 días por año?', 'no')],
    calcular(v) {
      const b = base(v); if (!b) return error('Revisa el sueldo y las fechas.');
      const sdi = b.sd * factorSDI(b.comp + 1, pos(v.ag)), tres = sdi * 90, pa = antig(b), v20 = v.veinte === 'si' ? sdi * 20 * b.anios : 0, fin = b.diasSal + b.ag + b.pv + b.prima, t = tres + pa + v20 + fin;
      return salida('Liquidación antes de impuestos', t, [['Salario diario integrado', sdi], ['Tres meses de salario', tres], ['Prima de antigüedad', pa], v20 && ['20 días por año', v20], ['Finiquito', fin]],
        [`Por ${n(b.anios, 1)} años de trabajo te corresponden <strong>${$f(t)}</strong>.`, 'Tienes dos meses desde el despido para reclamar. No firmes una renuncia si te están despidiendo.'], { barra: [['Tres meses', tres, COR.a], ['Antigüedad', pa, COR.c], ['20 días', v20, COR.d], ['Finiquito', fin, COR.e]].filter(x => x[1]) });
    },
    claves: [/despid|liquidaci|indemniz|corrieron/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'isr-liquidacion', prioridad: 11, titulo: 'ISR de una liquidación', corto: 'Qué parte de tu indemnización está exenta.',
    desc: 'Calcula cuánto ISR te descuentan de una indemnización o prima de antigüedad, con la exención de 90 UMA por cada año trabajado.',
    fuentes: [F.lisr, F.isr], ayuda: `Están exentas 90 UMA (${$f(90 * D.uma)}) por año trabajado; una fracción de más de seis meses cuenta como año completo. Al resto se le aplica la tasa que pagaste en tu último sueldo mensual. ${notaUMA}`,
    campos: [din('ind', 'Indemnización y prima de antigüedad', 120000, 'Sin el finiquito, que tiene sus propias exenciones.'), sal(14000), num('anios', 'Años trabajados', 5.9, 'años')],
    calcular(v) {
      if (!(v.ind > 0) || !(v.sal > 0) || !(v.anios > 0)) return error('Completa todos los datos.');
      const a = Math.max(1, v.anios % 1 > 0.5 ? Math.ceil(v.anios) : Math.floor(v.anios)), ex = Math.min(v.ind, 90 * D.uma * a), g = v.ind - ex, t = isrMes(v.sal) / v.sal, i = g * t;
      return salida('ISR a retener', i, [['Años que cuentan', a, 'entero'], ['Parte exenta', ex], ['Parte gravada', g], ['Tasa de tu último sueldo', t * 100, 'pct'], ['Recibes', v.ind - i]], `De ${$f(v.ind)}, <strong>${$f(ex)}</strong> no pagan impuesto. Recibes ${$f(v.ind - i)}.`);
    },
    claves: [/(isr|impuesto).*(liquidaci|indemniz|finiquito)/], desdeTexto: h => ({ ind: primero(h) })
  });

  T({
    id: 'prima-antiguedad', prioridad: 11, titulo: 'Prima de antigüedad', corto: '12 días por año, con tope de dos salarios mínimos.',
    desc: 'Calcula la prima de antigüedad por renuncia, despido o fallecimiento, con el tope de dos salarios mínimos de 2027.',
    fuentes: [F.lft, F.sm], ayuda: `Son 12 días de salario por año, y el salario que se toma en cuenta no pasa de ${$f(2 * D.sm)} diarios (${$f(2 * D.smFrontera)} en la frontera norte). Si renuncias, solo se paga desde los 15 años de servicio.`,
    campos: [sal(25000), num('anios', 'Años de servicio', 16, 'años'), op('m', 'Motivo de salida', 'renuncia', [['renuncia', 'Renuncia'], ['despido', 'Despido'], ['muerte', 'Fallecimiento']]), op('z', 'Zona', 'g', [['g', 'Resto del país'], ['f', 'Frontera norte']])],
    calcular(v) {
      if (!(v.sal > 0) || !(v.anios > 0)) return error('Completa sueldo y años.');
      if (v.m === 'renuncia' && v.anios < 15) return salida('Prima de antigüedad', 0, [], `Con ${n(v.anios)} años <strong>no corresponde</strong>: al renunciar se paga desde los 15.`);
      const top = 2 * (v.z === 'f' ? D.smFrontera : D.sm), sd = v.sal / 30, u = Math.min(sd, top), t = u * 12 * v.anios;
      return salida('Prima de antigüedad', t, [['Tu sueldo diario', sd], ['Sueldo que se usa', u], ['Días a pagar', 12 * v.anios, 'num']], [`Te corresponden <strong>${$f(t)}</strong>.`, sd > top ? 'Tu sueldo pasa del tope, así que se paga con dos salarios mínimos.' : '']);
    },
    claves: [/antiguedad/], desdeTexto: h => ({ sal: primero(h), anios: h.anios || undefined })
  });

  T({
    id: 'horas-extra', prioridad: 9, titulo: 'Calculadora de horas extra 2027', corto: 'Dobles y triples con la jornada de 46 horas.',
    desc: 'Calcula cuánto te deben pagar por tus horas extra de la semana con la nueva jornada máxima de 46 horas de 2027.',
    fuentes: [F.jornada, F.lft], ayuda: 'En 2027 la jornada máxima baja a 46 horas por semana. Las primeras 9 horas extra se pagan al doble. Las que pasan de ahí se pagan al triple, y la ley no permite más de 4 de esas. Valor de la hora = sueldo diario × 6 ÷ horas de tu jornada semanal.',
    campos: [sal(), num('j', 'Horas de tu jornada semanal', 46, 'horas'), num('h', 'Horas extra en la semana', 11, 'horas')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.j > 0) || !(v.h > 0)) return error('Completa sueldo, jornada y horas extra.');
      const hr = v.sal / 30 * 6 / v.j, d = Math.min(9, v.h), t = v.h - d, tot = hr * (d * 2 + t * 3);
      return salida('Pago por tus horas extra', tot, [['Tu hora normal', hr], [`${n(d)} horas dobles`, d * 2 * hr], t > 0 && [`${n(t)} horas triples`, t * 3 * hr]], [`Te deben <strong>${$f(tot)}</strong> por esa semana, además de tu sueldo.`, v.j > 46 ? 'Tu jornada pasa de 46 horas: desde el 1 de enero de 2027 ese excedente ya es tiempo extra.' : '', t > 4 ? 'Pasas del máximo permitido: 9 horas dobles y 4 triples por semana.' : '']);
    },
    claves: [/horas? extra|tiempo extra/], desdeTexto: h => ({ sal: primero(h), h: h.horas || undefined })
  });

  T({
    id: 'reduccion-jornada', prioridad: 10, titulo: 'Jornada de 40 horas: cómo te afecta', corto: 'Tus horas y el valor de tu hora de 2026 a 2030.',
    desc: 'Mira cómo baja la jornada máxima de 48 a 40 horas entre 2026 y 2030, y cuánto sube el valor de tu hora con el mismo sueldo.',
    fuentes: [F.jornada], ayuda: 'La jornada máxima es de 48 horas en 2026, 46 en 2027, 44 en 2028, 42 en 2029 y 40 en 2030. La ley prohíbe bajar sueldos o prestaciones por este cambio. No toma en cuenta los aumentos de sueldo que vengan.',
    campos: [sal(), num('j', 'Horas que trabajas hoy por semana', 48, 'horas')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.j > 0)) return error('Completa sueldo y horas.');
      const hr = h => v.sal / 30 * 6 / h, f = Object.entries(D.jornada).map(([a, [m]]) => [`${a}: ${Math.min(m, v.j)} horas, cada hora vale`, hr(Math.min(m, v.j))]), fin = Math.min(40, v.j);
      return salida('Tu hora en 2030', hr(fin), f, v.j > 40 ? `Trabajarás ${n(v.j - fin)} horas menos por semana con el mismo sueldo: tu hora sube <strong>${n((v.j / fin - 1) * 100, 1)}%</strong>.` : 'Ya trabajas 40 horas o menos, así que tu jornada no cambia.');
    },
    claves: [/40 horas|46 horas|jornada/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'prima-dominical', prioridad: 9, titulo: 'Prima dominical', corto: 'El 25% extra por trabajar en domingo.',
    desc: 'Calcula la prima dominical que te corresponde por los domingos trabajados en el mes.',
    fuentes: [F.lft], ayuda: 'Si trabajas en domingo y descansas otro día, te toca por lo menos 25% más sobre el sueldo de ese día. Si el domingo era tu descanso y no te dan otro, se paga además el doble del sueldo del día.',
    campos: [sal(), num('d', 'Domingos trabajados en el mes', 4), siNo('desc', '¿El domingo era tu día de descanso?', 'no')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.d > 0)) return error('Completa sueldo y domingos.');
      const s = v.sal / 30, p = s * 0.25 * v.d, x = v.desc === 'si' ? s * 2 * v.d : 0;
      return salida('Pago adicional', p + x, [['Sueldo de un día', s], ['Prima dominical', p], x && ['Descanso trabajado (doble)', x]], `Por ${n(v.d)} domingos te corresponden <strong>${$f(p + x)}</strong> más en el mes.`);
    },
    claves: [/dominical|domingo/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'dia-festivo', prioridad: 9, titulo: 'Pago por trabajar en día festivo', corto: 'El día normal más el doble.',
    desc: 'Calcula cuánto te deben pagar por trabajar en un día de descanso obligatorio.',
    fuentes: [F.lft], ayuda: 'El sueldo del día festivo ya va en tu sueldo. Si lo trabajas, te suman el doble (artículo 75). En total recibes el triple por ese día.',
    campos: [sal(), num('d', 'Días festivos trabajados', 1)],
    calcular(v) {
      if (!(v.sal > 0) || !(v.d > 0)) return error('Completa sueldo y días.');
      const s = v.sal / 30, x = s * 2 * v.d; return salida('Pago adicional', x, [['Sueldo normal de esos días', s * v.d], ['Total por esos días', s * v.d + x]], `Además de tu sueldo te tocan <strong>${$f(x)}</strong>.`);
    },
    claves: [/festivo.*(trabaj|pag)|(trabaj|pag).*festivo/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'ptu', prioridad: 9, titulo: 'Reparto de utilidades (PTU)', corto: 'Cuánto te toca y cuál es el tope.',
    desc: 'Estima tu reparto de utilidades con la ganancia de la empresa, tus días trabajados y tu sueldo, con el tope de tres meses.',
    fuentes: [F.lft, F.isr], ayuda: `Se reparte 10% de la utilidad fiscal: la mitad según los días trabajados y la mitad según los sueldos. El tope es de tres meses de tu sueldo o el promedio de lo que recibiste en los últimos tres años, lo que te convenga más. Están exentas 15 UMA (${$f(15 * D.uma)}). ${notaUMA}`,
    campos: [din('u', 'Utilidad fiscal de la empresa', 3000000), sal(12000, 'Tu sueldo base, sin extras.'), num('d', 'Días que trabajaste en el año', 365), num('td', 'Suma de días de todos los trabajadores', 7300, 'días', '20 personas todo el año son 7,300 días.'), din('ts', 'Sueldos anuales de todos', 2880000), din('prom', 'Promedio de tu PTU de los últimos 3 años', 0)],
    calcular(v) {
      if (!(v.u > 0) || !(v.sal > 0) || !(v.td > 0) || !(v.ts > 0)) return error('Completa los datos de la empresa y tu sueldo.');
      const m = v.u * 0.1 / 2, a = m * pos(v.d) / v.td, anual = v.sal * 12 * pos(v.d) / 365, b = m * anual / v.ts, tope = Math.max(v.sal * 3, pos(v.prom)), t = Math.min(a + b, tope), i = isrExtra(t - Math.min(t, 15 * D.uma), v.sal);
      return salida('Tu PTU antes de impuestos', t, [['Por días trabajados', a], ['Por sueldo', b], ['Tope', tope], ['ISR estimado', 0 - i], ['Recibes', t - i]], [`Te tocan <strong>${$f(t)}</strong>, unos ${$f(t - i)} después de impuestos.`, a + b > tope ? 'Tu parte pasaba del tope y se redujo.' : '']);
    },
    claves: [/\bptu\b|utilidades/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'salario-diario-integrado', prioridad: 9, titulo: 'Salario diario integrado (SDI)', corto: 'El factor de integración y el salario con el que cotizas.',
    desc: 'Calcula tu salario diario integrado con aguinaldo, vacaciones y prima vacacional: es la base de tus cuotas del IMSS y de tu indemnización.',
    fuentes: [F.lft, F.lss], ayuda: `Factor = (365 + días de aguinaldo + días de vacaciones × prima) ÷ 365. SDI = sueldo diario × factor. El IMSS lo limita a 25 UMA (${$f(25 * D.uma)}).`,
    campos: [sal(), num('anios', 'Año de servicio en curso', 1), num('ag', 'Días de aguinaldo', 15, 'días'), pct('prima', 'Prima vacacional', 25)],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      const f = factorSDI(Math.max(1, entero(v.anios)), pos(v.ag), pos(v.prima)), s = v.sal / 30, x = s * f;
      return salida('Salario diario integrado', x, [['Sueldo diario', s], ['Factor de integración', n(f, 4), 'texto'], ['Base mensual para el IMSS', Math.min(x, 25 * D.uma) * 30.4]], `Tu SDI es de <strong>${$f(x)}</strong>, ${n((f - 1) * 100, 1)}% más que tu sueldo diario.`);
    },
    claves: [/integrad|\bsdi\b|\bsbc\b/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'salario-minimo', prioridad: 8, titulo: 'Salario mínimo 2027', corto: 'Por día, semana, quincena y mes, y si te pagan de menos.',
    desc: 'Consulta el salario mínimo de 2027 en tu zona y revisa si lo que te pagan cumple la ley según los días que trabajas.',
    fuentes: [F.sm], ayuda: `Desde el 1 de enero de 2027 es de ${$f(D.sm)} por día en casi todo el país (sube 10.5%) y de ${$f(D.smFrontera)} en la Zona Libre de la Frontera Norte (sube 5%). El monto mensual es el diario × 365 ÷ 12.`,
    campos: [op('z', 'Zona', 'g', [['g', 'Resto del país'], ['f', 'Frontera norte']]), din('pago', 'Lo que te pagan al mes', 10000)],
    calcular(v) {
      const s = v.z === 'f' ? D.smFrontera : D.sm, m = s * 365 / 12;
      return salida('Salario mínimo mensual', m, [['Por día', s], ['Por semana', s * 7], ['Por quincena', s * 15], ['Por hora, con jornada de 46 horas', s * 6 / 46], v.pago > 0 && ['Diferencia con tu pago', v.pago - m]], [v.pago > 0 ? (v.pago < m - 1 ? `Si trabajas jornada completa, te están pagando <strong>${$f(m - v.pago)} menos</strong> que el mínimo. Puedes pedir asesoría gratis en la PROFEDET.` : `Tu pago cumple: equivale a ${n(v.pago / m)} salarios mínimos.`) : '']);
    },
    claves: [/salario minimo|sueldo minimo/], desdeTexto: h => ({ pago: primero(h), z: /fronter|tijuana|juarez/.test(h.texto) ? 'f' : undefined })
  });

  /* CONASAMI 2027, por día, fuera de la frontera norte (ahí todos son 462.91 salvo los de prensa) */
  const PROF = [['Albañil', 401.60], ['Ayudante o dependiente de farmacia', 354.99], ['Cajero de máquina registradora', 361.16], ['Cantinero', 368.54], ['Carpintero de obra negra', 401.60], ['Carpintero de muebles', 394.98], ['Cocinero mayor', 406.70], ['Colocador de mosaicos', 393.59], ['Costurero en taller', 360.65], ['Chofer de camión de carga', 409.84], ['Chofer de camioneta de carga', 398.23], ['Ebanista', 400.68], ['Electricista instalador', 393.59], ['Electricista de automóviles', 397.39], ['Empleado de góndola o anaquel', 353.95], ['Encargado de bodega', 366.59], ['Dependiente de ferretería', 373.91], ['Gasolinero', 360.65], ['Herrero', 388.51], ['Hojalatero', 394.98], ['Jornalero agrícola', 393.56], ['Mecánico de automóviles', 414.76], ['Peluquero o cultor de belleza', 377.27], ['Pintor de automóviles', 388.51], ['Pintor de casas', 385.89], ['Plomero', 386.57], ['Recamarero de hotel', 353.95], ['Repostero o pastelero', 401.60], ['Secretario auxiliar', 413.93], ['Soldador', 397.39], ['Carnicero en mostrador', 377.27], ['Trabajador del hogar', 378.43], ['Técnico en trabajo social', 448.43], ['Velador', 360.65], ['Reportero de prensa diaria', 779.53]];
  T({
    id: 'salario-minimo-profesional', prioridad: 10, titulo: 'Salario mínimo por oficio 2027', corto: '35 oficios con su mínimo por día y por mes.',
    desc: 'Busca tu oficio y mira el salario mínimo profesional de 2027: es más alto que el general y también es obligatorio.',
    fuentes: [F.sm], ayuda: `La CONASAMI fija mínimos para 61 profesiones y oficios; aquí están 35 de los más comunes. En la frontera norte todos ganan por lo menos ${$f(D.smFrontera)}, salvo los reporteros, que tienen un mínimo mayor.`,
    campos: [op('o', 'Oficio', 'Albañil', PROF.map(p => [p[0], p[0]])), op('z', 'Zona', 'g', [['g', 'Resto del país'], ['f', 'Frontera norte']])],
    calcular(v) {
      const p = PROF.find(x => x[0] === v.o), s = v.z === 'f' ? Math.max(D.smFrontera, p[1]) : p[1], g = v.z === 'f' ? D.smFrontera : D.sm;
      return salida('Mínimo por día', s, [['Por semana', s * 7], ['Por quincena', s * 15], ['Por mes', s * 365 / 12], ['Diferencia con el mínimo general', (s / g - 1) * 100, 'pct']], `${p[0]}: por lo menos <strong>${$f(s)}</strong> al día, ${$f(s * 365 / 12)} al mes.`);
    },
    claves: [{ test: t => /minimo/.test(t) && /albanil|cociner|chofer|electric|plomer|soldador|hogar|mecanic|oficio|profesional/.test(t) }],
    desdeTexto: h => { const p = PROF.find(x => h.texto.includes(x[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(' ')[0])); return { o: p && p[0] }; }
  });

  T({
    id: 'valor-hora', prioridad: 7, titulo: 'Cuánto vale tu hora de trabajo', corto: 'De sueldo mensual a pago por hora y por día.',
    desc: 'Convierte tu sueldo mensual en pago por hora y por día, bruto y neto.',
    fuentes: [F.lft, F.isr], ayuda: 'Por día: sueldo ÷ 30. Por hora: sueldo diario × 6 ÷ horas semanales. También mostramos la hora real: el sueldo neto dividido entre las horas que de verdad trabajas al mes.',
    campos: [sal(), num('j', 'Horas por semana', 46, 'horas')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.j > 0)) return error('Completa sueldo y horas.');
      const h = v.sal / 30 * 6 / v.j, r = neto(v.sal).neto / (v.j * 52 / 12);
      return salida('Tu hora según la ley', h, [['Tu día', v.sal / 30], ['Tu hora real, neta', r]], `Para horas extra se usa <strong>${$f(h)}</strong>. En la práctica, cada hora trabajada te deja ${$f(r)} netos.`);
    },
    claves: [/(vale|valor|pago).*hora|por hora/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'descuento-faltas', prioridad: 8, titulo: 'Descuento por faltas', corto: 'Cuánto pierdes por faltar, con el séptimo día.',
    desc: 'Calcula cuánto te pueden descontar por faltar al trabajo, con la parte proporcional del día de descanso.',
    fuentes: [F.lft], ayuda: 'Cada falta descuenta el sueldo del día. Además pierdes una sexta parte del descanso semanal pagado. El patrón no puede imponerte otra multa en dinero.',
    campos: [sal(), num('d', 'Días que faltaste', 1), siNo('sept', '¿Te descuentan la parte del descanso?', 'si')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.d > 0)) return error('Completa sueldo y días.');
      const s = v.sal / 30, a = s * v.d, b = v.sept === 'si' ? a / 6 : 0; return salida('Descuento', a + b, [['Sueldo de los días', a], b && ['Parte del descanso', b], ['Sueldo bruto del mes', v.sal - a - b]], [`Te pueden descontar <strong>${$f(a + b)}</strong>.`, v.d > 3 ? 'Más de tres faltas sin permiso en 30 días son causa de despido.' : '']);
    },
    claves: [/falt(as?|e|ar)\b/], desdeTexto: h => ({ sal: primero(h), d: h.dias || undefined })
  });

  T({
    id: 'incapacidad-imss', prioridad: 9, titulo: 'Pago por incapacidad del IMSS', corto: 'Cuánto te paga el IMSS por día según el motivo.',
    desc: 'Calcula el subsidio del IMSS por enfermedad general, riesgo de trabajo o maternidad según tu salario registrado.',
    fuentes: [F.lss], ayuda: `Enfermedad general: 60% del salario registrado desde el cuarto día, con cuatro semanas cotizadas antes. Riesgo de trabajo y maternidad: 100% desde el primer día. El salario se topa en 25 UMA (${$f(25 * D.uma)} por día). Algunas empresas pagan la diferencia, pero no están obligadas.`,
    campos: [sal(12000, 'El IMSS usa el salario con el que te registraron.'), num('d', 'Días de incapacidad', 14, 'días'), op('m', 'Motivo', 'e', [['e', 'Enfermedad general'], ['r', 'Riesgo de trabajo'], ['mat', 'Maternidad']])],
    calcular(v) {
      if (!(v.sal > 0) || !(v.d > 0)) return error('Completa sueldo y días.');
      const s = Math.min(v.sal / 30 * factorSDI(1), 25 * D.uma), e = v.m === 'e', dp = e ? Math.max(0, v.d - 3) : v.d, x = s * dp * (e ? 0.6 : 1), normal = v.sal / 30 * v.d;
      return salida('Te paga el IMSS', x, [['Salario registrado estimado', s], ['Días pagados', dp, 'num'], ['Tu sueldo de esos días', normal]], [`Por ${n(v.d)} días recibes <strong>${$f(x)}</strong>.`, e ? `Son ${$f(Math.max(0, normal - x))} menos que tu sueldo: los primeros tres días no se pagan.` : '']);
    },
    claves: [/incapacidad/], desdeTexto: h => ({ sal: primero(h), d: h.dias || undefined, m: /matern|embaraz/.test(h.texto) ? 'mat' : /accidente|riesgo/.test(h.texto) ? 'r' : undefined })
  });

  T({
    id: 'licencia-maternidad', prioridad: 10, titulo: 'Licencia de maternidad: fechas y pago', corto: 'Cuándo empieza, cuándo termina y cuánto paga el IMSS.',
    desc: 'Con tu fecha probable de parto, calcula las fechas de tu licencia de 84 días y el subsidio del IMSS.',
    fuentes: [F.lss, F.lft], ayuda: 'Son 84 días: 42 antes y 42 después del parto. Con autorización médica puedes pasar hasta cuatro de las seis semanas previas para después. Necesitas 30 semanas cotizadas en los 12 meses anteriores; si no las tienes, paga el patrón. El padre tiene 5 días laborables con sueldo.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-20'), sal(), num('sem', 'Semanas que quieres pasar para después', 0, 'semanas')],
    calcular(v) {
      const p = parse(v.p); if (!p || !(v.sal > 0)) return error('Completa la fecha y el sueldo.');
      const s = Math.min(4, entero(v.sem)), a = mas(p, -42 + 7 * s), b = mas(p, 41 + 7 * s), x = Math.min(v.sal / 30 * factorSDI(1), 25 * D.uma) * 84;
      return salida('Subsidio total por 84 días', x, [['Empieza', fecha(a), 'texto'], ['Termina', fecha(b), 'texto'], ['Regresas', fecha(mas(b, 1)), 'texto']], `Tu licencia va del <strong>${fecha(a)}</strong> al <strong>${fecha(b)}</strong>.`);
    },
    claves: [/matern/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'fondo-ahorro', prioridad: 7, titulo: 'Fondo de ahorro de la empresa', corto: 'Cuánto juntas en el año con la parte del patrón.',
    desc: 'Calcula cuánto recibes al final del año si tu empresa tiene fondo de ahorro y pone lo mismo que tú.',
    fuentes: [F.lisr], ayuda: `Para no pagar ISR, la parte del patrón debe ser igual a la tuya, sin pasar de 13% del sueldo ni de 1.3 UMA por día (${$f(1.3 * D.umaAnio)} al año). ${notaUMA}`,
    campos: [sal(), pct('p', 'Porcentaje que te descuentan', 13), pct('r', 'Rendimiento anual del fondo', 6)],
    calcular(v) {
      if (!(v.sal > 0) || !(v.p > 0)) return error('Completa sueldo y porcentaje.');
      const m = Math.min(v.sal * Math.min(13, v.p) / 100, 1.3 * D.umaAnio / 12), i = pos(v.r) / 1200; let s = 0; for (let k = 0; k < 12; k++) s = s * (1 + i) + 2 * m;
      return salida('Recibes al final del año', s, [['Tú pones', m * 12], ['Pone la empresa', m * 12], ['Rendimiento', s - 24 * m]], `Ahorrando ${$f(m)} al mes juntas <strong>${$f(s)}</strong>: por cada peso tuyo, la empresa pone otro.`);
    },
    claves: [/fondo de ahorro/], desdeTexto: h => ({ sal: primero(h), p: h.pct || undefined })
  });

  T({
    id: 'aumento-sueldo', prioridad: 7, titulo: 'Aumento de sueldo contra inflación', corto: 'Si tu aumento de verdad te deja ganando más.',
    desc: 'Compara tu aumento con la inflación y mira cuánto más recibirás neto.',
    fuentes: [F.isr], ayuda: `La inflación anual fue de ${n(D.inflacion)}% en la primera quincena de diciembre de 2026 (INEGI). El aumento real es (1 + aumento) ÷ (1 + inflación) − 1. El neto se calcula con ISR e IMSS.`,
    campos: [sal(), pct('p', 'Aumento', 6), pct('inf', 'Inflación del periodo', D.inflacion)],
    calcular(v) {
      if (!(v.sal > 0) || !isFinite(v.p)) return error('Completa sueldo y aumento.');
      const x = v.sal * (1 + v.p / 100), a = neto(v.sal).neto, b = neto(x).neto, r = ((1 + v.p / 100) / (1 + pos(v.inf) / 100) - 1) * 100;
      return salida('Nuevo sueldo bruto', x, [['Neto antes', a], ['Neto después', b], ['Más en tu bolsa cada mes', b - a], ['Aumento real', r, 'pct']], r > 0.05 ? `Le ganas a la inflación por <strong>${n(r)}%</strong>.` : r < -0.05 ? `Aunque cobres más, puedes comprar <strong>${n(-r)}% menos</strong> que antes.` : 'Tu aumento apenas empata con la inflación.');
    },
    claves: [/aumento.*(sueldo|salario)|me (subieron|aumentaron)/], desdeTexto: h => ({ sal: primero(h), p: h.pct || undefined })
  });

  T({
    id: 'nomina-o-honorarios', prioridad: 10, titulo: '¿Nómina u honorarios? Qué te conviene', corto: 'Compara un sueldo con un pago por honorarios.',
    desc: 'Compara lo que recibes en un año con nómina y prestaciones contra un pago por honorarios en RESICO, sin prestaciones.',
    fuentes: [F.isr, F.reforma, F.lft], ayuda: 'En nómina sumamos sueldo neto, aguinaldo, prima vacacional, la aportación de tu patrón al Infonavit y a tu Afore. En honorarios restamos el ISR de RESICO (de 1% a 2.5%) y el contador. No incluye el valor del servicio médico, la antigüedad ni la indemnización, que en honorarios no existen.',
    campos: [din('sal', 'Sueldo bruto en nómina', 20000), din('hon', 'Honorarios al mes, sin IVA', 23000), num('ag', 'Días de aguinaldo', 15, 'días'), din('cont', 'Contador y seguro por tu cuenta, al mes', 1500)],
    calcular(v) {
      if (!(v.sal > 0) || !(v.hon > 0)) return error('Completa los dos montos.');
      const ag = v.sal / 30 * pos(v.ag), ag2 = ag - isrExtra(Math.max(0, ag - 30 * D.uma), v.sal), pv = v.sal / 30 * 3, p = patronal(v.sal / 30.4 * factorSDI(1)), ah = (p.infonavit + p.retiro + p.ceav) * 12, a = neto(v.sal).neto * 12 + ag2 + pv + ah;
      const t = D.resico.find(x => v.hon <= x[0])[1], b = (v.hon * (1 - t / 100) - pos(v.cont)) * 12;
      return salida(a > b ? 'Nómina te deja más, por año' : 'Honorarios te dejan más, por año', Math.abs(a - b), [['Nómina: total del año', a], ['De eso, Afore e Infonavit', ah], ['Honorarios: total del año', b], ['Honorarios para empatar, al mes', (a / 12 + pos(v.cont)) / (1 - t / 100)]], `Para igualar la nómina tendrías que cobrar unos <strong>${$f((a / 12 + pos(v.cont)) / (1 - t / 100))}</strong> al mes de honorarios.`);
    },
    claves: [/nomina.*honorario|honorario.*nomina/], desdeTexto: h => ({ sal: h.montos[0], hon: h.montos[1] })
  });

  T({
    id: 'costo-trabajador', cat: 'negocios', prioridad: 9, titulo: 'Cuánto cuesta un trabajador al patrón', corto: 'Sueldo, IMSS, Infonavit, nómina y prestaciones.',
    desc: 'Calcula el costo real de contratar: sueldo, cuotas del IMSS de 2027, Infonavit, impuesto sobre nómina y prestaciones de ley.',
    fuentes: [F.imss, F.ceav, F.lft], ayuda: `Suma cuota fija del IMSS, enfermedad, invalidez, guarderías, retiro, cesantía y vejez con la tasa de 2027 (de 3.15% a 8.603% según el salario), Infonavit (5%), impuesto estatal sobre nómina, aguinaldo y prima vacacional. ${notaUMA}`,
    campos: [sal(), pct('riesgo', 'Prima de riesgo de trabajo', 0.54355, '0.54355% es la clase I (oficinas y comercios).'), pct('isn', 'Impuesto sobre nómina de tu estado', 3, 'Mira la tasa de cada estado en la calculadora de impuesto sobre nómina.'), num('ag', 'Días de aguinaldo', 15, 'días')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe el sueldo.');
      const sbc = v.sal / 30.4 * factorSDI(1, pos(v.ag)), p = patronal(sbc, pos(v.riesgo)), im = p.total - p.infonavit, isn = v.sal * pos(v.isn) / 100, ag = v.sal / 30 * pos(v.ag) / 12, pv = v.sal / 30 * 3 / 12, t = v.sal + p.total + isn + ag + pv;
      return salida('Costo mensual total', t, [['Sueldo', v.sal], ['Cuotas del IMSS y Afore', im], ['Infonavit', p.infonavit], ['Impuesto sobre nómina', isn], ['Aguinaldo y prima, por mes', ag + pv], p.obrera && ['De las cuotas, la parte del trabajador', p.obrera]], `Un sueldo de ${$f(v.sal)} te cuesta <strong>${$f(t)}</strong> al mes, ${n((t / v.sal - 1) * 100, 1)}% más.`, { barra: [['Sueldo', v.sal, COR.a], ['IMSS y Afore', im, COR.b], ['Infonavit', p.infonavit, COR.c], ['Nómina', isn, COR.d], ['Prestaciones', ag + pv, COR.e]] });
    },
    claves: [/(cuesta|costo).*(trabajador|empleado)|contratar/], desdeTexto: h => ({ sal: primero(h) })
  });
})();
