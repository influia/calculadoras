/* Colombia: trabajo y nómina */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, F, saludTrab, aportes, retencion, conAux, neto, entero, pos, parse, mas, dias, dias360, fecha, festivos, error, salida, R, din, pct, dt, num, op, siNo, COR, notaUVT, notaLey } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const primero = h => h.montos[0], sal = (v = 2500000, nota = 'Antes de descuentos y sin auxilio de transporte.') => din('sal', 'Sueldo mensual', v, nota);
  const mes = op('abr', 'Mes del pago', 'no', [['no', 'Enero a marzo de 2027'], ['si', 'Desde abril de 2027']], 'Solo cambia para quien gana cuatro salarios mínimos o más.');
  const aux = s => conAux(s) ? D.aux : 0;
  const notaAux = `Ganan auxilio de transporte (${$f(D.aux)}) quienes reciben hasta dos salarios mínimos: ${$f(2 * D.sm)}.`;
  const hora = s => s / D.horas, dominical = f => f >= new Date(2027, 6, 1) ? 100 : 90;

  T({
    id: 'sueldo-neto', prioridad: 10, titulo: 'Calculadora de sueldo neto', corto: 'Cuánto te queda después de salud, pensión y retención.',
    desc: 'Escribe tu sueldo y mira cuánto te descuentan de salud, pensión, fondo de solidaridad y retención en la fuente en 2027.',
    fuentes: [F.sm, F.ley, F.nomina, F.uvt], ayuda: `Salud: 4% hasta tres salarios mínimos y hasta 6,5% en los sueldos más altos. Pensión: 4%. Desde cuatro salarios mínimos se suma el fondo de solidaridad. La retención usa la tabla nueva, con los topes anuales divididos en 12. ${notaAux} ${notaLey} ${notaUVT}`,
    campos: [sal(3000000), mes, siNo('dep', '¿Tienes personas a cargo ante la DIAN?', 'no', 'Baja la retención. Debes entregar el certificado a tu empresa.'), din('otros', 'Otros descuentos del mes', 0, 'Libranza, fondo de empleados, embargo…')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      if (v.sal < D.sm) return error(`Un mes completo no puede pagarse por debajo del mínimo: ${$f(D.sm)}. Para trabajo por días, usa la calculadora de empleada doméstica por días.`);
      const r = neto(v.sal, { abril: v.abr === 'si', dep: v.dep === 'si' }), o = pos(v.otros), q = r.neto - o;
      return salida('Recibes', q, [['Sueldo', v.sal], r.aux && ['Auxilio de transporte', r.aux], [`Salud (${n(r.ap.tSalud, 1)}%)`, -r.ap.salud], ['Pensión (4%)', -r.ap.pension], r.ap.fsp && [`Fondo de solidaridad (${n(r.ap.tFsp, 1)}%)`, -r.ap.fsp], ['Retención en la fuente', 0 - r.rt.imp], o && ['Otros descuentos', -o]],
        [`De ${$f(v.sal + r.aux)} te quedan <strong>${$f(q)}</strong>.`, r.ap.tSalud > 4 ? `Ganas más de tres salarios mínimos: tu aporte a salud ya no es de 4% sino de ${n(r.ap.tSalud, 1)}%.` : '', r.rt.imp > 0 ? '' : 'Con este sueldo no te toca retención en la fuente.'],
        { barra: [['Recibes', q, COR.a], ['Salud y pensión', r.ap.total, COR.c], ['Retención', r.rt.imp, COR.b], ['Otros', o, COR.d]] });
    },
    claves: [/sueldo neto|salario neto|cuanto me (queda|llega|descuentan|pagan)|si gano|gano \d/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'sueldo-bruto', prioridad: 9, titulo: 'De sueldo neto a bruto', corto: 'Qué sueldo pedir para recibir lo que quieres.',
    desc: 'Di cuánto quieres recibir cada mes y calculamos el sueldo que tienes que negociar, ya con descuentos.',
    fuentes: [F.sm, F.ley, F.nomina], ayuda: `Busca el sueldo que, después de salud, pensión, fondo de solidaridad y retención, deja el neto que pediste. ${notaAux} ${notaUVT}`,
    campos: [din('net', 'Lo que quieres recibir al mes', 4000000)],
    calcular(v) {
      if (!(v.net > 0)) return error('Escribe cuánto quieres recibir.');
      if (v.net < neto(D.sm).neto) return error(`Con el salario mínimo y el auxilio ya recibes ${$f(neto(D.sm).neto)}. Escribe un valor mayor.`);
      /* El neto da saltos en los cambios de tramo: se busca el primer sueldo que alcanza */
      const paso = Math.max(1000, v.net / 2000); let b = D.sm; while (neto(b).neto < v.net) b += paso;
      let a = Math.max(D.sm, b - paso); for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (neto(m).neto < v.net) a = m; else b = m; }
      const r = neto(b);
      return salida('Sueldo a negociar', b, [r.aux && ['Auxilio de transporte', r.aux], ['Salud y pensión', -r.ap.total], ['Retención en la fuente', 0 - r.rt.imp], ['Recibes', r.neto]], `Para recibir ${$f(v.net)} pide un sueldo de <strong>${$f(b)}</strong>.`);
    },
    claves: [/neto a bruto|sueldo bruto|quiero (recibir|ganar)|libres/], desdeTexto: h => ({ net: primero(h) })
  });

  T({
    id: 'salario-minimo', prioridad: 9, titulo: 'Salario mínimo 2027 en Colombia', corto: 'Al mes, por día y por hora, con el auxilio.',
    desc: 'Mira cuánto es el salario mínimo de 2027 por los días que trabajas, con auxilio de transporte y descuentos.',
    fuentes: [F.sm], ayuda: `El salario mínimo de 2027 es de ${$f(D.sm)} y el auxilio de transporte de ${$f(D.aux)}. El día se calcula sobre 30 y la hora sobre 210. En 2026 eran ${$f(D.sm26)} y ${$f(D.aux26)}.`,
    campos: [num('d', 'Días del mes que te pagan', 30, 'días')],
    calcular(v) {
      const d = Math.min(30, entero(v.d)); if (!d) return error('Escribe los días.');
      const s = D.sm * d / 30, a = D.aux * d / 30, x = s * 0.08;
      return salida('Total antes de descuentos', s + a, [['Salario', s], ['Auxilio de transporte', a], ['Salud y pensión (8%)', -x], ['Recibes', s + a - x], ['Por día, sin auxilio', D.sm / 30], ['Por hora', D.sm / D.horas]], [`Por ${d} días te tocan <strong>${$f(s + a)}</strong> y recibes ${$f(s + a - x)}.`, `El mínimo subió ${n((D.sm / D.sm26 - 1) * 100, 1)}% frente a 2026.`]);
    },
    claves: [/(salario|sueldo) minimo|\bsmmlv\b|\bsmlv\b/]
  });

  T({
    id: 'auxilio-de-transporte', prioridad: 8, titulo: 'Auxilio de transporte 2027', corto: 'Si te toca y cuánto por los días trabajados.',
    desc: 'Revisa si por tu sueldo te corresponde el auxilio de transporte y cuánto te deben pagar este mes.',
    fuentes: [F.sm], ayuda: `${notaAux} Se paga por los días que efectivamente vas a trabajar. No hace parte del salario, pero sí cuenta para la prima y las cesantías.`,
    campos: [sal(2200000), num('d', 'Días que fuiste a trabajar, con sus descansos', 30, 'días')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      const d = Math.min(30, entero(v.d)), a = aux(v.sal) * d / 30;
      return salida('Auxilio del mes', a, [['Tope de sueldo', 2 * D.sm], ['Tu sueldo', v.sal]], a ? `Te deben pagar <strong>${$f(a)}</strong>, sin descuento de salud ni pensión.` : v.sal > 2 * D.sm ? `<strong>No te toca</strong>: ganas ${$f(v.sal - 2 * D.sm)} más que el tope.` : 'Sin días trabajados no se paga.');
    },
    claves: [/auxilio (de )?transporte|subsidio de transporte/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'prima-de-servicios', prioridad: 10, titulo: 'Calculadora de prima de servicios', corto: 'La de junio o la de diciembre, según tus días.',
    desc: 'Calcula tu prima de servicios de cada semestre según tu sueldo, el auxilio de transporte y los días que trabajaste.',
    fuentes: [F.sm], fuentesTitulo: 'Referencia', ayuda: `Prima = (sueldo + auxilio de transporte) × días trabajados en el semestre ÷ 360. Un semestre completo son 180 días. Es el artículo 306 del Código Sustantivo del Trabajo. Si ganas comisiones u horas extras, usa el promedio. ${notaAux}`,
    campos: [sal(), num('d', 'Días trabajados en el semestre', 180, 'días')],
    calcular(v) {
      const d = Math.min(180, entero(v.d)); if (!(v.sal > 0) || !d) return error('Completa sueldo y días.');
      const b = v.sal + aux(v.sal), p = b * d / 360;
      return salida('Prima del semestre', p, [['Base', b], ['Días que cuentan', d, 'entero'], ['Las dos primas de un año completo', b]], [`Te corresponden <strong>${$f(p)}</strong>.`, 'La de junio se paga hasta el 30 y la de diciembre hasta el 20. No tiene descuentos de salud ni pensión.']);
    },
    claves: [/\bprima\b/], desdeTexto: h => ({ sal: primero(h), d: h.dias || undefined })
  });

  T({
    id: 'cesantias', prioridad: 10, titulo: 'Calculadora de cesantías', corto: 'Lo que te consignan cada año en el fondo.',
    desc: 'Calcula tus cesantías del año o de los días que trabajaste, con el auxilio de transporte incluido.',
    fuentes: [F.sm], fuentesTitulo: 'Referencia', ayuda: `Cesantías = (sueldo + auxilio de transporte) × días trabajados ÷ 360. El empleador las consigna en tu fondo hasta el 14 de febrero. Las de 2026 se calculan con el sueldo y el auxilio de 2026 (${$f(D.aux26)}). ${notaAux}`,
    campos: [sal(), num('d', 'Días trabajados en el año', 360, 'días')],
    calcular(v) {
      const d = Math.min(360, entero(v.d)); if (!(v.sal > 0) || !d) return error('Completa sueldo y días.');
      const b = v.sal + aux(v.sal), c = b * d / 360, i = c * 0.12 * d / 360;
      return salida('Cesantías', c, [['Base', b], ['Intereses que te pagan a ti', i]], [`Te corresponden <strong>${$f(c)}</strong>, y además ${$f(i)} de intereses.`, 'Puedes retirarlas al terminar el contrato, para vivienda o para estudio.']);
    },
    claves: [/cesantia/], desdeTexto: h => ({ sal: primero(h), d: h.dias || undefined })
  });

  T({
    id: 'intereses-de-cesantias', prioridad: 11, titulo: 'Intereses de cesantías', corto: 'El 12% anual que te pagan en enero.',
    desc: 'Calcula los intereses de tus cesantías, que el empleador te paga directamente hasta el 31 de enero.',
    fuentes: [F.sm], fuentesTitulo: 'Referencia', ayuda: 'Intereses = cesantías × 12% × días trabajados ÷ 360 (Ley 52 de 1975). Si no te los pagan a tiempo, la ley obliga a pagarte el doble.',
    campos: [din('c', 'Cesantías a 31 de diciembre', 2750000), num('d', 'Días trabajados en el año', 360, 'días')],
    calcular(v) {
      const d = Math.min(360, entero(v.d)); if (!(v.c > 0) || !d) return error('Completa los datos.');
      const i = v.c * 0.12 * d / 360;
      return salida('Intereses', i, [['Tasa por tus días', 12 * d / 360, 'pct'], ['Si no te pagan a tiempo', i * 2]], `Te deben pagar <strong>${$f(i)}</strong> a más tardar el 31 de enero.`);
    },
    claves: [/interes.*cesantia/], desdeTexto: h => ({ c: primero(h), d: h.dias || undefined })
  });

  T({
    id: 'vacaciones', prioridad: 9, titulo: 'Calculadora de vacaciones', corto: 'Cuánto te pagan y cuándo vuelves.',
    desc: 'Calcula el valor de tus vacaciones acumuladas y la fecha de regreso, sin contar domingos ni festivos.',
    fuentes: [F.sm], fuentesTitulo: 'Referencia', ayuda: 'Por cada año trabajado son 15 días hábiles (Código Sustantivo del Trabajo, art. 186). Si se pagan en dinero: sueldo × días trabajados ÷ 720. No incluyen auxilio de transporte ni horas extras. Los festivos ya tienen en cuenta el nuevo de julio.',
    campos: [sal(), num('d', 'Días trabajados sin vacaciones', 360, 'días'), dt('ini', 'Primer día de descanso', '2027-06-14'), siNo('sab', '¿El sábado cuenta como hábil?', 'no')],
    calcular(v) {
      const i = parse(v.ini); if (!(v.sal > 0) || !(v.d > 0) || !i) return error('Completa los datos.');
      const h = v.d * 15 / 360, val = v.sal * v.d / 720, q = Math.floor(h), fes = [...festivos(i.getFullYear()), ...festivos(i.getFullYear() + 1)].map(f => +f[0]);
      const habil = f => f.getDay() && (v.sab === 'si' || f.getDay() < 6) && !fes.includes(+f); let f = i, k = 0, g = 0; while (k < q && g++ < 400) { if (habil(f)) k++; f = mas(f, 1); } while (!habil(f)) f = mas(f, 1);
      return salida('Valor de las vacaciones', val, [['Días hábiles que te tocan', h, 'num'], q && ['Vuelves a trabajar', fecha(f), 'texto'], q && ['Días seguidos de descanso', dias(i, f), 'entero']], [`Tienes ${n(h, 1)} días hábiles acumulados, que valen <strong>${$f(val)}</strong> si se pagan en dinero.`, 'Cuando sales a disfrutarlas te pagan todos los días de descanso, también los domingos y festivos.']);
    },
    claves: [/vacacion/], desdeTexto: h => ({ sal: primero(h) })
  });

  function base(v) {
    const a = parse(v.ini), b = parse(v.fin); if (!(v.sal > 0) || !a || !b || b < a) return null;
    const ene = new Date(b.getFullYear(), 0, 1), sem = new Date(b.getFullYear(), b.getMonth() < 6 ? 0 : 6, 1), max = (x, y) => x > y ? x : y;
    const total = dias360(a, b), dA = Math.min(360, dias360(max(a, ene), b)), dS = Math.min(180, dias360(max(a, sem), b)), bp = v.sal + aux(v.sal), ces = bp * dA / 360;
    return { total, dA, dS, bp, ces, int: ces * 0.12 * dA / 360, prima: bp * dS / 360 };
  }
  const contrato = [sal(2500000), dt('ini', 'Fecha de ingreso', '2024-02-01'), dt('fin', 'Último día de trabajo', '2027-01-31')];

  T({
    id: 'liquidacion', prioridad: 11, titulo: 'Calculadora de liquidación laboral', corto: 'Todo lo que te deben al terminar el contrato.',
    desc: 'Suma cesantías, intereses, prima, vacaciones y días sin pagar al terminar tu contrato, sea por renuncia o por despido.',
    fuentes: [F.sm, F.despido], ayuda: `Cesantías, intereses y prima se liquidan sobre el sueldo más el auxilio de transporte. Las vacaciones, solo sobre el sueldo. Se cuentan las cesantías del último año y la prima del último semestre: lo anterior ya debió pagarse. ${notaAux} Si te despidieron sin justa causa, suma la indemnización.`,
    campos: [...contrato, num('pend', 'Días trabajados sin pagar', 0, 'días'), num('vac', 'Días hábiles de vacaciones que te deben', 15, 'días')],
    calcular(v) {
      const b = base(v); if (!b) return error('Revisa el sueldo y las fechas.');
      const p = b.bp / 30 * pos(v.pend), vac = v.sal / 30 * pos(v.vac), t = b.ces + b.int + b.prima + vac + p;
      return salida('Total de la liquidación', t, [[`Cesantías (${b.dA} días)`, b.ces], ['Intereses de cesantías', b.int], [`Prima (${b.dS} días)`, b.prima], ['Vacaciones', vac], p && ['Días sin pagar', p]],
        [`Te corresponden <strong>${$f(t)}</strong> antes de descuentos.`, 'Si tus cesantías del año pasado todavía no están en el fondo, reclámalas aparte.', 'Si no te pagan al salir, cada día de retraso puede costarle al empleador un día de tu salario.'],
        { barra: [['Cesantías e intereses', b.ces + b.int, COR.a], ['Prima', b.prima, COR.c], ['Vacaciones', vac, COR.d], ['Días', p, COR.e]] });
    },
    claves: [/liquidaci|finiquito|renunci/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'indemnizacion-por-despido', prioridad: 11, titulo: 'Indemnización por despido sin justa causa', corto: 'Contrato indefinido, fijo o por obra.',
    desc: 'Calcula la indemnización que te deben si te despiden sin justa causa, según tu contrato, tu sueldo y tu tiempo de trabajo.',
    fuentes: [F.despido], ayuda: `Contrato indefinido con sueldo menor a diez salarios mínimos (${$f(10 * D.sm)}): 30 días por el primer año y 20 por cada año siguiente, en proporción. Desde diez salarios: 20 y 15 días. En contrato fijo se paga lo que falta para el vencimiento. En obra o labor, lo que falta, con un mínimo de 15 días.`,
    campos: [sal(3000000), op('t', 'Tipo de contrato', 'i', [['i', 'Indefinido'], ['f', 'Término fijo'], ['o', 'Obra o labor']]), dt('ini', 'Fecha de ingreso', '2023-01-15'), dt('fin', 'Fecha del despido', '2027-01-15'), dt('ven', 'Fecha en que vencía el contrato', '2027-06-30', 'Solo para término fijo u obra.')],
    calcular(v) {
      const a = parse(v.ini), b = parse(v.fin); if (!(v.sal > 0) || !a || !b || b <= a) return error('Revisa el sueldo y las fechas.');
      let d; const tot = dias360(a, b), alto = v.sal >= 10 * D.sm;
      if (v.t === 'i') { const [p, s] = alto ? [20, 15] : [30, 20]; d = p + s * Math.max(0, tot - 360) / 360; }
      else { const f = parse(v.ven); if (!f || f <= b) return error('Escribe la fecha en que vencía el contrato, después del despido.'); d = dias360(mas(b, 1), f); if (v.t === 'o') d = Math.max(15, d); }
      const x = v.sal / 30 * d;
      return salida('Indemnización', x, [['Tiempo trabajado', tot / 360, 'num', 'años'], ['Días de salario que te deben', d, 'num'], ['Valor de cada día', v.sal / 30]], [`Te corresponden <strong>${$f(x)}</strong>, además de tu liquidación.`, 'Si hubo justa causa comprobada, no hay indemnización, pero la liquidación se paga igual.']);
    },
    claves: [/despid|indemniz|me echaron|sin justa causa/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'horas-extras', prioridad: 10, titulo: 'Calculadora de horas extras', corto: 'Diurnas, nocturnas y en domingo o festivo.',
    desc: 'Calcula cuánto te deben pagar por tus horas extras diurnas, nocturnas y de domingos o festivos en 2027.',
    fuentes: [F.horas], ayuda: `La hora ordinaria es el sueldo dividido entre ${D.horas}, porque la jornada es de 42 horas por semana desde el 15 de julio de 2026. Recargos: extra diurna 25%, extra nocturna 75%. En domingo o festivo se suma 90% hasta el 30 de junio de 2027 y 100% después. La noche empieza a las 7:00 p. m. El máximo legal es de 2 horas al día y 12 por semana.`,
    campos: [sal(D.sm), num('ed', 'Extras diurnas', 8, 'horas'), num('en', 'Extras nocturnas', 4, 'horas'), num('dd', 'Extras diurnas en domingo o festivo', 0, 'horas'), num('dn', 'Extras nocturnas en domingo o festivo', 0, 'horas'), op('p', 'Periodo', '90', [['90', 'Hasta el 30 de junio de 2027'], ['100', 'Desde el 1 de julio de 2027']])],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      const h = hora(v.sal), p = +v.p, x = [[v.ed, 25, 'Extras diurnas'], [v.en, 75, 'Extras nocturnas'], [v.dd, 25 + p, 'Diurnas en domingo o festivo'], [v.dn, 75 + p, 'Nocturnas en domingo o festivo']].map(([k, r, t]) => [`${t} (+${r}%)`, pos(k) * h * (1 + r / 100)]), t = x.reduce((a, b) => a + b[1], 0);
      return salida('Total de horas extras', t, [['Tu hora ordinaria', h], ...x.filter(y => y[1])], [`Te deben pagar <strong>${$f(t)}</strong> además del sueldo.`, 'Las horas extras son salario: suben tu base de salud, pensión, prima y cesantías.']);
    },
    claves: [/horas? extras?/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'dominicales-y-festivos', prioridad: 10, titulo: 'Recargo por domingos y festivos', corto: 'El 90% de hoy y el 100% desde julio de 2027.',
    desc: 'Calcula cuánto te pagan por trabajar un domingo o un festivo dentro de tu jornada, de día o de noche.',
    fuentes: [F.horas], ayuda: 'La Ley 2466 de 2025 sube el recargo por etapas: 80% desde julio de 2025, 90% desde julio de 2026 y 100% desde el 1 de julio de 2027. De noche se suma el 35% nocturno. El recargo se paga además del sueldo si ese día ya está incluido en tu mes.',
    campos: [sal(D.sm), num('d', 'Horas de día', 7, 'horas'), num('k', 'Horas de noche (desde las 7 p. m.)', 0, 'horas'), dt('f', 'Fecha', '2027-01-11'), op('m', '¿El día ya está incluido en tu sueldo?', 'no', [['no', 'No, se paga aparte'], ['si', 'Sí, solo el recargo']])],
    calcular(v) {
      const f = parse(v.f); if (!(v.sal > 0) || !f || !(pos(v.d) + pos(v.k))) return error('Completa sueldo, horas y fecha.');
      if (f < new Date(2026, 6, 15)) return error('Esta cuenta sirve para fechas desde el 15 de julio de 2026, con la jornada de 42 horas.');
      const p = dominical(f), h = hora(v.sal), b = v.m === 'si' ? 0 : 100, x = pos(v.d) * h * (b + p) / 100, y = pos(v.k) * h * (b + p + 35) / 100, fe = festivos(f.getFullYear()).find(z => +z[0] === +f);
      return salida('Te deben pagar', x + y, [['Tu hora ordinaria', h], ['Recargo de esa fecha', p, 'pct'], x && ['Horas de día', x], y && ['Horas de noche', y]], [fe ? `Ese día es festivo: ${fe[1]}.` : f.getDay() ? 'Ese día no es domingo ni festivo. El recargo aplica si es tu día de descanso obligatorio pactado.' : 'Ese día es domingo.', p === 90 ? `Desde el 1 de julio de 2027 las mismas horas valdrán <strong>${$f((pos(v.d) * (b + 100) + pos(v.k) * (b + 135)) * h / 100)}</strong>.` : '']);
    },
    claves: [/domin(go|ical)|festivo.*(pag|trabaj)|(pag|trabaj).*festivo/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'recargo-nocturno', prioridad: 10, titulo: 'Calculadora de recargo nocturno', corto: 'El 35% por trabajar desde las 7 p. m.',
    desc: 'Calcula el recargo que te deben por las horas de tu jornada que caen entre las 7 de la noche y las 6 de la mañana.',
    fuentes: [F.horas], ayuda: 'El trabajo entre 7:00 p. m. y 6:00 a. m. tiene un recargo de 35% sobre la hora ordinaria. Antes del 25 de diciembre de 2025 la noche empezaba a las 9:00 p. m. Estas horas hacen parte de tu jornada: si son extras, el recargo es de 75%.',
    campos: [sal(D.sm), num('h', 'Horas nocturnas por turno', 3, 'horas'), num('t', 'Turnos al mes', 24)],
    calcular(v) {
      const k = pos(v.h) * pos(v.t); if (!(v.sal > 0) || !k) return error('Completa sueldo, horas y turnos.');
      const x = hora(v.sal) * 0.35 * k;
      return salida('Recargo del mes', x, [['Horas nocturnas', k, 'num'], ['Recargo por hora', hora(v.sal) * 0.35]], `Se suman <strong>${$f(x)}</strong> a tu sueldo de ${$f(v.sal)}.`);
    },
    claves: [/nocturn|turno de noche/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'valor-hora', prioridad: 8, titulo: 'Cuánto vale tu hora de trabajo', corto: 'Con la jornada de 42 horas.',
    desc: 'Pasa tu sueldo mensual a valor por hora, por día y por semana con la jornada de 42 horas.',
    fuentes: [F.horas], ayuda: `Con 42 horas semanales el mes tiene ${D.horas} horas pagadas (42 ÷ 6 × 30). Antes se dividía entre 220, así que la misma hora ahora vale más aunque el sueldo no cambie.`,
    campos: [sal(), num('j', 'Horas de tu jornada por semana', 42, 'horas')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.j > 0)) return error('Completa los datos.');
      const h = v.sal / (v.j * 5);
      return salida('Tu hora vale', h, [['Por día', v.sal / 30], ['Por semana', v.sal * 7 / 30], ['Con la jornada anterior de 44 horas', v.sal / 220]], [`Cada hora de tu trabajo vale <strong>${$f(h)}</strong>.`, v.j > 42 ? 'Desde julio de 2026 lo que pasa de 42 horas se paga como hora extra.' : '']);
    },
    claves: [/valor.*hora|cuanto vale.*hora|gano por hora/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'retencion-por-salarios', prioridad: 11, titulo: 'Retención en la fuente por salarios 2027', corto: 'La tabla nueva, que empieza en 65 UVT.',
    desc: 'Calcula paso a paso la retención en la fuente de tu sueldo con la tabla de 2027, tus aportes y tus deducciones.',
    fuentes: [F.ley, F.nomina, F.uvt], ayuda: `Procedimiento 1: al sueldo se le restan salud, pensión y solidaridad, luego las deducciones y 25% exento. Las rebajas no pasan de 40% ni de 1.180 UVT al año. La base en UVT se busca en la tabla del artículo 383, que ahora empieza en 65 UVT. Dividimos los topes anuales entre 12: el Gobierno todavía debe ajustar el reglamento. ${notaUVT}`,
    campos: [sal(7000000), siNo('dep', '¿Personas a cargo?', 'no', 'Resta 10% del sueldo, hasta 32 UVT.'), din('viv', 'Intereses de crédito de vivienda al mes', 0), din('prep', 'Medicina prepagada al mes', 0), din('vol', 'Ahorro en pensión voluntaria o AFC al mes', 0)],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      const ap = aportes(v.sal), r = retencion(v.sal, ap.total, { dep: v.dep === 'si', viv: pos(v.viv), prep: pos(v.prep), vol: pos(v.vol) });
      return salida('Retención del mes', r.imp, [['Salud, pensión y solidaridad', -ap.total], ['Deducciones y parte exenta', -r.resta], ['Base', r.base], ['Base en UVT', r.uvt, 'num'], ['Tarifa de tu tramo', r.tasa, 'pct']], [r.imp ? `Te retienen <strong>${$f(r.imp)}</strong>, el ${n(r.imp / v.sal * 100, 1)}% de tu sueldo.` : 'No te toca retención: tu base no llega a 65 UVT.', r.uvt > 65 && r.uvt <= 95 ? 'Estás en el tramo nuevo. En 2026 no te retenían.' : '']);
    },
    claves: [/retencion.*(salari|sueldo|nomina)|(salari|sueldo|nomina).*retencion|retefuente.*(sueldo|salario)/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'descuento-de-salud', prioridad: 9, titulo: 'Nuevo descuento de salud 2027', corto: 'Cuánto más te quitan si ganas más de tres mínimos.',
    desc: 'Compara tu aporte a salud de 2026 con el de 2027 y mira cuánto baja tu sueldo con la nueva escala.',
    fuentes: [F.ley, F.nomina], ayuda: `Hasta tres salarios mínimos (${$f(3 * D.sm)}) sigue en 4%. Más de tres y hasta cuatro, 4,5%. Hasta diez, 5,5%. Hasta veinte, 6%. Por encima, 6,5%. El porcentaje se aplica a todo el sueldo y no solo a lo que pasa del tramo. ${notaLey}`,
    campos: [sal(6500000)],
    calcular(v) {
      if (!(v.sal >= D.sm)) return error(`Escribe un sueldo desde el mínimo: ${$f(D.sm)}.`);
      const b = Math.min(v.sal, 25 * D.sm), t = saludTrab(b), x = b * t / 100, a = b * 0.04;
      return salida('Aporte a salud del mes', x, [['Tu tarifa', t, 'pct'], ['Con el 4% de antes', a], ['Diferencia al mes', x - a], ['Diferencia al año', (x - a) * 12]], x > a ? `Desde enero te descuentan <strong>${$f(x - a)}</strong> más al mes.` : 'Para ti no cambia nada: sigues en 4%.');
    },
    claves: [/(descuento|aporte|cotizacion).*salud|salud.*(descuento|aporte|sueldo)/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'salario-integral', prioridad: 9, titulo: 'Calculadora de salario integral', corto: 'Compáralo con un sueldo ordinario.',
    desc: 'Mira cuánto recibes con salario integral y qué sueldo ordinario con prestaciones te daría lo mismo en el año.',
    fuentes: [F.sm, F.ley], ayuda: `El salario integral incluye prima, cesantías e intereses. El mínimo legal es de 13 salarios mínimos: ${$f(13 * D.sm)} en 2027. Salud y pensión se calculan sobre 70%. Las vacaciones se pagan aparte. ${notaUVT}`,
    campos: [din('sal', 'Salario integral', 28000000)],
    calcular(v) {
      if (!(v.sal >= 13 * D.sm - 1)) return error(`El salario integral no puede ser menor a ${$f(13 * D.sm)} en 2027.`);
      const ap = aportes(v.sal, false, true), rt = retencion(v.sal, ap.total), q = v.sal - ap.total - rt.imp, eq = v.sal * 12 / (12 + 1 + 1 + 0.12);
      return salida('Recibes al mes', q, [['Base de aportes (70%)', ap.ibc], ['Salud, pensión y solidaridad', -ap.total], ['Retención en la fuente', -rt.imp], ['Sueldo ordinario equivalente', eq]], `Un sueldo ordinario de <strong>${$f(eq)}</strong> más prima, cesantías e intereses cuesta lo mismo al año. En el integral recibes ese dinero mes a mes.`);
    },
    claves: [/salario integral/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'incapacidad', prioridad: 10, titulo: 'Pago de una incapacidad médica', corto: 'Qué porcentaje te pagan y quién.',
    desc: 'Calcula cuánto recibes durante una incapacidad por enfermedad común o por accidente de trabajo.',
    fuentes: [{ t: 'Tabla de incapacidades', url: 'https://knowmygovt.com/colombia/licencias-incapacidades/tabla-incapacidades/' }, F.sm], ayuda: `Enfermedad común: 66,67% del sueldo hasta el día 90 y 50% del 91 al 180, sin bajar del salario mínimo. Los dos primeros días los paga el empleador y los demás la EPS. Desde el día 181 responde el fondo de pensiones, según el concepto médico. En un accidente de trabajo la ARL paga 100%.`,
    campos: [sal(), num('d', 'Días de incapacidad', 10, 'días'), op('t', 'Origen', 'c', [['c', 'Enfermedad común'], ['l', 'Accidente o enfermedad laboral']])],
    calcular(v) {
      const d = entero(v.d); if (!(v.sal > 0) || !d) return error('Completa sueldo y días.');
      if (d > 180 && v.t === 'c') return error('Desde el día 181 el pago depende del fondo de pensiones y del concepto de rehabilitación. Calcula hasta 180 días.');
      const s = v.sal / 30, min = D.sm / 30, a = v.t === 'l' ? s : Math.max(min, s * 0.6667), b = Math.max(min, s * 0.5), x = v.t === 'l' ? s * d : a * Math.min(d, 90) + b * Math.max(0, d - 90), emp = v.t === 'l' ? s : a * Math.min(2, d);
      return salida('Te pagan', x, [['Sueldo normal de esos días', s * d], ['Dejas de recibir', s * d - x], [v.t === 'l' ? 'Primer día, a cargo del empleador' : 'A cargo del empleador', emp], [v.t === 'l' ? 'A cargo de la ARL' : 'A cargo de la EPS', x - emp]], `Por ${d} día${d > 1 ? 's' : ''} recibes <strong>${$f(x)}</strong>.`);
    },
    claves: [/incapacidad|enferm/], desdeTexto: h => ({ sal: primero(h), d: h.dias || undefined })
  });

  T({
    id: 'licencia-de-maternidad-y-paternidad', prioridad: 10, titulo: 'Licencia de maternidad y paternidad', corto: 'Las fechas y lo que te pagan.',
    desc: 'Calcula cuándo termina tu licencia de maternidad o paternidad y cuánto te paga la EPS.',
    fuentes: [{ t: 'Licencias de maternidad y paternidad en 2027', url: 'https://actualicese.com/licencias-de-maternidad-y-paternidad/' }], ayuda: 'Maternidad: 18 semanas con el 100% del sueldo, o 20 en parto múltiple o hijo con discapacidad. Paternidad: 2 semanas. Si cotizaste menos tiempo que el embarazo, el pago puede ser proporcional. Los padres pueden pactar una licencia compartida.',
    campos: [op('t', 'Licencia', '18', [['18', 'Maternidad'], ['20', 'Maternidad, parto múltiple'], ['2', 'Paternidad']]), sal(), dt('i', 'Primer día de licencia', '2027-02-01')],
    calcular(v) {
      const i = parse(v.i), d = +v.t * 7; if (!(v.sal > 0) || !i) return error('Completa sueldo y fecha.');
      const x = v.sal / 30 * d;
      return salida('Pago de la licencia', x, [['Días', d, 'entero'], ['Último día de licencia', fecha(mas(i, d - 1)), 'texto'], ['Vuelves a trabajar desde', fecha(mas(i, d)), 'texto']], `Son ${v.t} semanas pagadas: <strong>${$f(x)}</strong> en total.`);
    },
    claves: [/matern|patern|embaraz|bebe/], desdeTexto: h => ({ sal: primero(h), t: /patern/.test(h.texto) ? '2' : '18' })
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 8, titulo: 'Aumento de sueldo contra la inflación', corto: 'Si tu aumento te hace ganar o perder.',
    desc: 'Compara el aumento que te dieron con la inflación y mira cuánto ganas o pierdes de poder de compra.',
    fuentes: [{ t: 'Inflación a noviembre de 2026 (DANE)', url: 'https://gestrent.com/blog/incremento-arriendo' }, F.sm], ayuda: `La inflación de los últimos 12 meses a noviembre de 2026 fue de ${n(D.ipcNov)}%. El dato de todo el año sale en enero. Por ley solo es obligatorio subir los sueldos que quedan por debajo del nuevo mínimo; los demás se negocian, aunque la jurisprudencia protege el poder de compra.`,
    campos: [din('a', 'Sueldo anterior', 2500000), din('b', 'Sueldo nuevo', 2650000), pct('i', 'Inflación del año', D.ipcNov)],
    calcular(v) {
      if (!(v.a > 0) || !(v.b > 0)) return error('Escribe los dos sueldos.');
      const p = (v.b / v.a - 1) * 100, m = v.a * (1 + pos(v.i) / 100), r = (v.b / m - 1) * 100;
      return salida('Aumento real', r, [['Aumento en el papel', p, 'pct'], ['Sueldo que empata con la inflación', m], ['Diferencia al mes', v.b - m]], [r >= 0 ? `Le ganaste a la inflación: compras <strong>${n(r, 1)}%</strong> más que hace un año.` : `Perdiste poder de compra. Para empatar te faltan <strong>${$f(m - v.b)}</strong> al mes.`, v.b < D.sm ? `Ojo: el nuevo sueldo queda por debajo del mínimo de 2027, ${$f(D.sm)}.` : ''], { f: 'pct' });
    },
    claves: [/aument.*(sueldo|salario)|(sueldo|salario).*aument/], desdeTexto: h => ({ a: primero(h), b: h.montos[1] })
  });

  T({
    id: 'subsidio-de-desempleo', prioridad: 10, titulo: 'Subsidio de desempleo', corto: 'Lo que paga tu caja si te quedas sin trabajo.',
    desc: 'Mira si cumples los requisitos del Mecanismo de Protección al Cesante y cuánto recibirías cada mes.',
    fuentes: [{ t: 'Cómo solicitar el subsidio de desempleo', url: 'https://www.bloomberglinea.com/latinoamerica/colombia/perdio-su-empleo-en-colombia-como-solicitar-el-subsidio-de-desempleo-y-el-pago-de-salud-y-pension/' }, F.sm], ayuda: `En total son 1,5 salarios mínimos (${$f(1.5 * D.sm)}) en cuatro pagos que bajan: 40%, 30%, 20% y 10%. Además, la caja puede pagar tu salud y pensión hasta por seis meses. Los cupos dependen del dinero que tenga cada caja. Los montos se ajustan al salario mínimo del momento.`,
    campos: [op('t', 'Eras', 'd', [['d', 'Empleado'], ['i', 'Independiente']]), num('m', 'Meses aportados a una caja en los últimos 3 años', 14, 'meses'), siNo('o', '¿Tienes otro ingreso o trabajo?')],
    calcular(v) {
      const min = v.t === 'd' ? 12 : 24, ok = v.m >= min && v.o === 'no', t = 1.5 * D.sm;
      if (!ok) return salida('Recibirías', 0, [['Meses que piden', min, 'entero']], v.o === 'si' ? 'No puedes tener otra fuente de ingresos para recibirlo.' : `Te faltan <strong>${n(min - pos(v.m), 0)} meses</strong> de aportes a una caja de compensación.`);
      return salida('Recibirías en total', t, [['Mes 1', t * 0.4], ['Mes 2', t * 0.3], ['Mes 3', t * 0.2], ['Mes 4', t * 0.1]], ['Cumples el tiempo mínimo. Pídelo en la última caja donde estuviste afiliado e inscríbete en el Servicio Público de Empleo.']);
    },
    claves: [/desemple|cesante|sin trabajo|quede sin/]
  });

  T({
    id: 'aprendiz-sena', prioridad: 10, titulo: 'Sueldo de aprendiz SENA', corto: 'Etapa lectiva y etapa práctica.',
    desc: 'Calcula cuánto debe recibir un aprendiz en cada etapa y cuánto le cuesta a la empresa.',
    fuentes: [F.sm, { t: 'Valores laborales de 2027', url: 'https://contablementeasesores.com/valores-salario-minimo-2027/' }], ayuda: 'La Ley 2466 de 2025 convirtió el aprendizaje en contrato laboral especial: 75% del salario mínimo en etapa lectiva y 100% en la práctica. En la práctica también hay prestaciones y auxilio de transporte. Una empresa que no contrata al aprendiz paga 1,5 salarios mínimos al mes.',
    campos: [num('l', 'Meses de etapa lectiva', 6, 'meses'), num('p', 'Meses de etapa práctica', 6, 'meses')],
    calcular(v) {
      const l = pos(v.l), p = pos(v.p); if (!(l + p)) return error('Escribe los meses.');
      const a = D.sm * 0.75, b = D.sm + D.aux;
      return salida('Total que recibe', a * l + b * p, [['Al mes en etapa lectiva', a], ['Al mes en etapa práctica, con auxilio', b], ['Si la empresa paga la cuota en dinero, al mes', D.sm * 1.5]], `En ${n(l + p)} meses el aprendiz recibe <strong>${$f(a * l + b * p)}</strong>, antes de prestaciones y descuentos.`);
    },
    claves: [/aprendiz|\bsena\b|practicante/]
  });

  T({
    id: 'contrato-o-prestacion-de-servicios', prioridad: 11, titulo: '¿Contrato laboral o prestación de servicios?', corto: 'Qué oferta te deja más en el año.',
    desc: 'Compara un sueldo con prestaciones contra un pago por prestación de servicios, ya descontada la seguridad social.',
    fuentes: [F.sm, F.ley, F.arl], ayuda: 'En el contrato laboral sumamos prima, cesantías, intereses y vacaciones. En prestación de servicios tú pagas salud, pensión y ARL sobre 40% de lo que cobras, y no tienes prestaciones. No incluye el impuesto de renta del año ni las retenciones, que son un anticipo.',
    campos: [din('s', 'Sueldo con contrato laboral', 3000000), din('h', 'Honorarios al mes como contratista', 4000000), num('m', 'Meses al año con contrato de servicios', 12, 'meses')],
    calcular(v) {
      if (!(v.s > 0) || !(v.h > 0)) return error('Escribe los dos valores.');
      const N = neto(v.s), b = v.s + aux(v.s), lab = (N.neto + N.rt.imp) * 12 + b * 2.12 - (aux(v.s) ? D.aux / 2 : 0), ss = seguridad(v.h).total, ind = (v.h - ss) * Math.min(12, pos(v.m));
      let a = v.s, z = v.s * 4; const k = Math.max(1, Math.min(12, pos(v.m))); for (let i = 0; i < 50; i++) { const m = (a + z) / 2; if ((m - seguridad(m).total) * k < lab) a = m; else z = m; }
      return salida(lab >= ind ? 'El contrato laboral te deja más' : 'Los servicios te dejan más', Math.abs(lab - ind), [['Contrato laboral en el año', lab], ['Prestación de servicios en el año', ind], ['Seguridad social que pagas al mes', ss], ['Honorarios que empatan', z]], [`Para igualar un sueldo de ${$f(v.s)} deberías cobrar unos <strong>${$f(z)}</strong> al mes como contratista.`, 'Si cumples horario y recibes órdenes, puede ser un contrato laboral aunque el papel diga otra cosa.']);
    },
    claves: [/prestacion de servicios.*(contrato|sueldo)|contrato.*prestacion|contratista o emplead/], desdeTexto: h => ({ s: h.montos[0], h: h.montos[1] })
  });
  /* Seguridad social de un contratista: 40 % del ingreso, mínimo un salario */
  function seguridad(h, riesgo = 1) { const ibc = Math.max(D.sm, Math.min(h * 0.4, 25 * D.sm)), r = { ibc, salud: ibc * U.saludInd(ibc) / 100, pension: ibc * 0.16, fsp: ibc * U.fsp(ibc) / 100, arl: ibc * D.arl[riesgo] / 100 }; r.total = r.salud + r.pension + r.fsp + r.arl; return r; }
  U.seguridad = seguridad;

  T({
    id: 'embargo-de-sueldo', prioridad: 10, titulo: 'Cuánto te pueden embargar del sueldo', corto: 'La parte protegida según el tipo de deuda.',
    desc: 'Calcula el máximo que un juez puede embargar de tu sueldo por deudas comunes, de cooperativas o por alimentos.',
    fuentes: [F.sm], fuentesTitulo: 'Referencia', ayuda: 'Código Sustantivo del Trabajo, artículos 154 a 156. Deuda común: solo una quinta parte de lo que pasa del salario mínimo. Cooperativas legalmente autorizadas y cuotas de alimentos: hasta 50% de cualquier salario. La cuenta se hace sobre el sueldo después de los descuentos de ley.',
    campos: [sal(3500000), op('t', 'Tipo de deuda', 'c', [['c', 'Banco, tarjeta o particular'], ['a', 'Alimentos o cooperativa']])],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.');
      const b = v.sal - aportes(v.sal).total, x = v.t === 'a' ? b * 0.5 : Math.max(0, b - D.sm) / 5;
      return salida('Máximo embargable al mes', x, [['Sueldo después de salud y pensión', b], ['Te queda', b - x]], x ? `Te pueden quitar hasta <strong>${$f(x)}</strong> al mes.` : 'Por una deuda común <strong>no te pueden embargar</strong>: tu sueldo no pasa del mínimo.');
    },
    claves: [/embarg/], desdeTexto: h => ({ sal: primero(h) })
  });
})();
