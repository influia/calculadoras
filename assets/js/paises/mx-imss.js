/* México: IMSS, Afore y pensiones */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.mx.util;
  const { $f, n, D, F, isrMes, factorSDI, ceav, obrero, patronal, entero, pos, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const primero = h => h.montos[0];
  const HOY = '2027-01-04';
  const F73 = { t: 'Tabla del artículo 167 de la Ley 73', url: 'https://www.semanas-cotizadas.com.mx/tabla-de-cuantia-basica' };
  const F97 = { t: 'Semanas y pensión garantizada, Ley 97', url: 'https://www.elcontribuyente.mx/pension-imss-ley-97/' };
  const FRET = { t: 'Retiros parciales de la Afore', url: 'https://idconline.mx/seguridad-social/2026/03/19/retiros-parciales-en-tu-afore-requisitos-y-cuanto-dinero-te-dan' };
  const FBIE = { t: 'Pensiones del Bienestar: montos vigentes', url: 'https://www.infobae.com/mexico/2026/12/27/cuanto-aumentara-la-pension-del-bienestar-2027-y-que-dia-se-realiza-el-primer-deposito-con-el-aumento/' };

  /* [hasta cuántos salarios mínimos, cuantía básica %, incremento anual %] */
  const T73 = [[1, 80, 0.563], [1.25, 77.11, 0.814], [1.5, 58.18, 1.178], [1.75, 49.23, 1.43], [2, 42.67, 1.615], [2.25, 37.65, 1.756], [2.5, 33.68, 1.868], [2.75, 30.48, 1.958], [3, 27.83, 2.033], [3.25, 25.6, 2.096], [3.5, 23.7, 2.149], [3.75, 22.07, 2.195], [4, 20.65, 2.235], [4.25, 19.39, 2.271], [4.5, 18.29, 2.302], [4.75, 17.3, 2.33], [5, 16.41, 2.355], [5.25, 15.61, 2.377], [5.5, 14.88, 2.398], [5.75, 14.22, 2.416], [6, 13.62, 2.433], [Infinity, 13, 2.45]];
  const EDAD = { 60: 75, 61: 80, 62: 85, 63: 90, 64: 95, 65: 100 };
  const MIN73 = D.sm * 30.4 * 1.11;
  /* sp: salario promedio diario de las últimas 250 semanas */
  function ley73(sp, sem, edad, conyuge, hijos) {
    const s = Math.min(sp, 25 * D.uma), t = T73.find(x => s / D.sm <= x[0]), ex = Math.max(0, sem - 500), r = ex % 52, k = Math.floor(ex / 52) + (r > 26 ? 1 : r >= 13 ? 0.5 : 0);
    const p = Math.min(100, t[1] + t[2] * k), e = EDAD[Math.max(60, Math.min(65, edad))], cuantia = s * 365 / 12 * p / 100 * e / 100;
    const asig = Math.min((conyuge ? 15 : 0) + 10 * hijos || 15, 100), total = Math.min(cuantia * (1 + asig / 100), s * 365 / 12) * 1.11;
    return { veces: s / D.sm, basica: t[1], inc: t[2] * k, k, p, e, cuantia, asig, calc: total, mes: Math.max(MIN73, total) };
  }
  const M40 = D.imss.retiro + D.imss.ceavObrero + 8.603 + 1.425 + 2.375; // 15.528 % en 2027

  J({
    id: 'cuotas-imss', prioridad: 7, titulo: 'Calculadora de cuotas del IMSS 2027', corto: 'Lo que pagas tú y lo que paga tu patrón, ramo por ramo.',
    desc: 'Calcula las cuotas obrero patronales del IMSS y del Infonavit con las tasas de cesantía y vejez de 2027.',
    fuentes: [F.imss, F.ceav, F.lss], ayuda: `La base es el salario diario integrado × días del mes, con tope de 25 UMA. En 2027 la cuota patronal de cesantía y vejez va de 3.15% a 8.603%. Usa la UMA de ${$f(D.uma)}; la nueva rige desde el 1 de febrero de 2027.`,
    campos: [din('sal', 'Sueldo mensual bruto', 15000), num('anios', 'Año de servicio en curso', 1), pct('riesgo', 'Prima de riesgo de trabajo', 0.54355, 'Clase I. Tu empresa tiene la suya.')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe el sueldo.');
      const s = v.sal / 30.4 * factorSDI(Math.max(1, entero(v.anios))), o = obrero(s), p = patronal(s, pos(v.riesgo));
      return salida('Total de cuotas al mes', o.total + p.total, [['Salario diario integrado', s], ['Te descuentan a ti', o.total], ['Paga el patrón', p.total], ['· Enfermedad y maternidad', p.fija + p.exc + p.medicos + p.dinero], ['· Riesgo de trabajo', p.riesgo], ['· Invalidez y vida', p.iv], ['· Guarderías', p.guarderia], ['· Retiro', p.retiro], [`· Cesantía y vejez (${n(ceav(s), 3)}%)`, p.ceav], ['· Infonavit', p.infonavit], ['Llega a tu Afore', p.retiro + p.ceav + (o.minimo ? s * 30.4 * 0.01125 : o.ceav)]],
        o.minimo ? 'Con salario mínimo el patrón paga toda la cuota: a ti no te pueden descontar nada.' : `A ti te descuentan <strong>${$f(o.total)}</strong> y tu patrón paga ${$f(p.total)}.`, { barra: [['Tú', o.total, COR.b], ['Patrón', p.total, COR.a]] });
    },
    claves: [/cuotas?.*imss|\bimss\b/], desdeTexto: h => ({ sal: primero(h) })
  });

  J({
    id: 'pension-ley-73', prioridad: 9, titulo: 'Calculadora de pensión IMSS Ley 73', corto: 'Tu pensión según semanas, salario promedio y edad.',
    desc: 'Si empezaste a cotizar antes del 1 de julio de 1997, estima tu pensión de cesantía o vejez con la tabla del artículo 167.',
    fuentes: [F73, F.lss, F.sm], ayuda: `Se toma el salario promedio de tus últimas 250 semanas y se mide en salarios mínimos. La tabla da un porcentaje básico y un aumento por cada 52 semanas arriba de 500. Eso se multiplica por tu edad (75% a los 60, 100% a los 65), se suman las asignaciones familiares y el factor de 1.11. La pensión mínima estimada para 2027 es de ${$f(MIN73)}.`,
    campos: [din('sp', 'Salario promedio mensual de los últimos 5 años', 18000), num('sem', 'Semanas cotizadas', 1500, 'semanas'), num('edad', 'Edad al pensionarte', 65, 'años'), siNo('con', '¿Tienes esposa, esposo o pareja?', 'si'), num('hij', 'Hijos menores de 16 o estudiando hasta 25', 0)],
    calcular(v) {
      if (!(v.sp > 0) || !(v.sem > 0)) return error('Completa salario y semanas.');
      if (v.sem < 500) return error(`Te faltan ${n(500 - v.sem)} semanas: la Ley 73 pide 500 como mínimo.`);
      if (!(v.edad >= 60)) return error('La pensión de cesantía empieza a los 60 años.');
      const r = ley73(v.sp / 30.4, v.sem, Math.floor(v.edad), v.con === 'si', entero(v.hij));
      return salida('Pensión mensual estimada', r.mes, [['Salario promedio en salarios mínimos', r.veces, 'num'], ['Cuantía básica', r.basica, 'pct'], [`Aumentos por ${n(r.k, 1)} años extra`, r.inc, 'pct'], ['Porcentaje por edad', r.e, 'pct'], ['Asignaciones familiares o ayuda', r.asig, 'pct'], ['Pensión en el año, sin aguinaldo', r.mes * 12]],
        [`Recibirías unos <strong>${$f(r.mes)}</strong> al mes, el ${n(r.mes / v.sp * 100)}% de tu salario promedio.`, r.calc < MIN73 ? 'El cálculo da menos que el mínimo, así que te toca la pensión mínima.' : '', v.edad < 65 ? `A los 65 serían ${$f(ley73(v.sp / 30.4, v.sem, 65, v.con === 'si', entero(v.hij)).mes)}, con las mismas semanas.` : '']);
    },
    claves: [/ley 73|pension.*imss|pensionar|jubil/], desdeTexto: h => ({ sp: primero(h), edad: h.anios >= 60 ? h.anios : undefined })
  });

  J({
    id: 'modalidad-40', prioridad: 11, titulo: 'Costo de la Modalidad 40 en 2027', corto: 'Cuánto pagas al mes según el salario que elijas.',
    desc: 'Calcula la cuota mensual de la Modalidad 40 del IMSS con la tasa de 2027 y cuánto suma en varios años.',
    fuentes: [{ t: 'Costo y tasa de la Modalidad 40', url: 'https://idconline.mx/seguridad-social/2026/03/17/cuanto-cuesta-la-modalidad-40-del-imss-en-2026' }, F.ceav, F.imss], ayuda: `La tasa de 2027 es de ${n(M40, 3)}%: retiro (2%), cesantía y vejez (1.125% + 8.603%), gastos médicos (1.425%) e invalidez y vida (2.375%). Sube cada enero hasta 2030. El salario no puede ser menor al último con el que cotizaste ni mayor a 25 UMA (${$f(25 * D.uma)} por día). No incluye servicio médico.`,
    campos: [din('sal', 'Salario mensual con el que quieres cotizar', 45000), num('meses', 'Meses que vas a pagar', 24, 'meses')],
    calcular(v) {
      if (!(v.sal > 0) || !(v.meses > 0)) return error('Completa salario y meses.');
      const top = 25 * D.uma * 30.4, s = Math.min(v.sal, top), tasa = a => M40 - 8.603 + D.imss.ceav[6][Math.min(4, Math.max(1, a - 2026))], m = s * M40 / 100; let t = 0; for (let k = 0; k < entero(v.meses); k++) t += s * tasa(2027 + Math.floor(k / 12)) / 100;
      return salida('Cuota mensual en 2027', m, [['Salario que se registra', s], ['Tasa de 2027', n(M40, 3) + '%', 'texto'], [`Total por ${entero(v.meses)} meses`, t], ['Semanas que sumas', Math.round(entero(v.meses) * 365 / 12 / 7), 'entero']], [`Pagarías <strong>${$f(m)}</strong> al mes.`, v.sal > top ? `El máximo es ${$f(top)} al mes.` : '', 'Si dejas de pagar dos meses seguidos, el IMSS te da de baja.']);
    },
    claves: [/modalidad 40|mod(alidad)? ?40/], desdeTexto: h => ({ sal: h.montos.filter(x => x !== 40)[0], meses: h.meses || undefined })
  });

  J({
    id: 'conviene-modalidad-40', prioridad: 12, titulo: '¿Conviene la Modalidad 40?', corto: 'Cuánto sube tu pensión y en cuánto tiempo recuperas.',
    desc: 'Compara tu pensión de Ley 73 con y sin Modalidad 40, cuánto inviertes y en cuántos meses lo recuperas.',
    fuentes: [F73, F.ceav, F.lss], ayuda: 'El salario promedio se recalcula con las últimas 250 semanas: las que pagas en Modalidad 40 reemplazan a las más viejas. Suponemos la edad de retiro que indiques en los dos casos y pesos de 2027. Solo sirve para Ley 73, y debes inscribirte dentro de los cinco años desde tu baja.',
    campos: [din('sp', 'Salario promedio mensual actual', 12000), num('sem', 'Semanas cotizadas hoy', 1200, 'semanas'), din('sal', 'Salario mensual en Modalidad 40', 45000), num('meses', 'Meses que pagarías', 36, 'meses'), num('edad', 'Edad de retiro', 65, 'años'), siNo('con', '¿Tienes esposa, esposo o pareja?', 'si')],
    calcular(v) {
      if (!(v.sp > 0) || !(v.sem >= 500) || !(v.sal > 0) || !(v.meses > 0) || !(v.edad >= 60)) return error('Completa los datos. Necesitas por lo menos 500 semanas y 60 años de edad al retiro.');
      const m = Math.min(58, entero(v.meses)), s = Math.min(v.sal, 25 * D.uma * 30.4), w = Math.min(250, m * 365 / 84), prom = (s * w + v.sp * (250 - w)) / 250, c = v.con === 'si', e = Math.floor(v.edad);
      const a = ley73(v.sp / 30.4, v.sem, e, c, 0).mes, b = ley73(prom / 30.4, v.sem + w, e, c, 0).mes; let t = 0; for (let k = 0; k < m; k++) t += s * (M40 - 8.603 + D.imss.ceav[6][Math.min(4, 1 + Math.floor(k / 12))]) / 100;
      const g = b - a, r = g > 0 ? t / g : Infinity;
      return salida('Tu pensión sube, al mes', g, [['Pensión sin Modalidad 40', a], ['Pensión con Modalidad 40', b], ['Nuevo salario promedio', prom], ['Inviertes en total', t], ['Lo recuperas en', r < 1e6 ? n(Math.ceil(r)) + ' meses' : 'No se recupera', 'texto']], g > 0 ? `Pones ${$f(t)} y tu pensión sube <strong>${$f(g)}</strong> al mes: lo recuperas en ${n(r / 12, 1)} años de pensión.` : 'Con esos datos la Modalidad 40 <strong>no mejora</strong> tu pensión.');
    },
    claves: [/conviene.*modalidad|modalidad.*conviene/], desdeTexto: h => ({ sp: h.montos.filter(x => x !== 40)[0] })
  });

  const semanasDe = y => Math.min(1000, 750 + 25 * (y - 2021));
  J({
    id: 'semanas-ley-97', prioridad: 10, titulo: 'Cuándo me pensiono con Ley 97', corto: 'El año en que juntas edad y semanas.',
    desc: 'Si empezaste a cotizar desde julio de 1997, calcula cuándo cumples las semanas que pide el IMSS: 900 en 2027 y 1,000 desde 2031.',
    fuentes: [F97, F.lss], ayuda: 'La Ley 97 pide 875 semanas en 2026, 900 en 2027 y 25 más cada año hasta llegar a 1,000 en 2031. La edad mínima es de 60 años por cesantía y 65 por vejez. Aquí se cuentan 52 semanas por año trabajado.',
    campos: [num('edad', 'Tu edad', 52, 'años'), num('sem', 'Semanas cotizadas', 640, 'semanas'), num('m', 'Meses al año que cotizas', 12, 'meses')],
    calcular(v) {
      if (!(v.edad > 0) || !(v.sem >= 0) || !(v.m >= 0)) return error('Completa tus datos.');
      const ps = 52 * Math.min(12, v.m) / 12; let y = 2027, s = v.sem, e = v.edad; while ((e < 60 || s < semanasDe(y)) && y < 2090) { y++; s += ps; e++; }
      if (y >= 2090) return error('A ese ritmo no juntas las semanas. Prueba con más meses por año o revisa la negativa de pensión y el retiro del saldo de tu Afore.');
      return salida('Puedes pensionarte en', String(y), [['Tendrás', e, 'entero', 'años'], ['Semanas acumuladas', s, 'entero'], ['Semanas que piden ese año', semanasDe(y), 'entero'], ['Te faltan hoy para 900', Math.max(0, 900 - v.sem), 'entero']], `A tu ritmo cumples los dos requisitos en <strong>${y}</strong>, con ${n(e)} años y ${n(s, 0)} semanas.`, { f: 'texto' });
    },
    claves: [/ley 97|semanas (cotizadas|para|necesito)/], desdeTexto: h => ({ sem: h.montos[0] })
  });

  J({
    id: 'semanas-cotizadas', prioridad: 9, titulo: 'Semanas cotizadas entre dos fechas', corto: 'Convierte tiempo trabajado en semanas del IMSS.',
    desc: 'Calcula cuántas semanas cotizaste en un empleo con su fecha de alta y de baja en el IMSS.',
    fuentes: [F.lss], ayuda: 'Semanas = días cotizados ÷ 7. Si sobran más de tres días, cuentan como otra semana completa. Compara el resultado con tu constancia oficial del IMSS, que es gratis.',
    campos: [dt('a', 'Fecha de alta', '2014-02-10'), dt('b', 'Fecha de baja', '2021-08-31'), num('otras', 'Semanas de otros empleos', 0, 'semanas')],
    calcular(v) {
      const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a) return error('Revisa las fechas.');
      const d = dias(a, b) + 1, s = Math.floor(d / 7) + (d % 7 > 3 ? 1 : 0), t = s + entero(v.otras);
      return salida('Semanas cotizadas', t, [['Días del empleo', d, 'entero'], ['Semanas del empleo', s, 'entero'], ['En años', t / 52, 'num']], [`Ese empleo suma <strong>${n(s)} semanas</strong>.`, t >= 500 ? 'Ya pasas de las 500 que pide la Ley 73.' : `Para las 500 de la Ley 73 faltan ${n(500 - t)}.`], { f: 'entero' });
    },
    claves: [/cuantas semanas.*cotiz/]
  });

  /* Saldo de la Afore: aportaciones de ley con la tasa de cada año y rendimiento real */
  function afore(saldo, sal, anios, rend, extra) {
    const i = Math.pow(1 + rend / 100, 1 / 12) - 1, s = Math.min(sal / 30.4 * factorSDI(1), 25 * D.uma); let x = saldo, ap = 0;
    for (let k = 0; k < anios * 12; k++) { const m = s * 30.4 * (2 + 1.125 + ceav(s, 2027 + Math.floor(k / 12))) / 100 + extra; x = x * (1 + i) + m; ap += m; }
    return { x, ap, m: s * 30.4 * (3.125 + ceav(s)) / 100 };
  }
  J({
    id: 'afore-proyeccion', prioridad: 9, titulo: 'Cuánto voy a tener en mi Afore', corto: 'Tu saldo al retiro y la pensión que daría.',
    desc: 'Proyecta el saldo de tu Afore al retiro con tu sueldo, tu saldo actual y lo que ahorres por tu cuenta, en pesos de hoy.',
    fuentes: [F.ceav, F97, F.lss], ayuda: 'Suma lo que ponen tú y tu patrón (2% de retiro, 1.125% tuyo y de 3.15% a 11.875% patronal, según salario y año). El rendimiento es real: ya descontada la inflación y la comisión. La pensión se estima repartiendo el saldo en 20 años con 3% real. No incluye la cuota social del gobierno ni la pensión garantizada.',
    campos: [din('sal', 'Sueldo mensual bruto', 15000), din('saldo', 'Saldo actual de tu Afore', 180000), num('anios', 'Años que te faltan', 25, 'años'), din('extra', 'Ahorro voluntario al mes', 500), pct('r', 'Rendimiento real anual', 3.5)],
    calcular(v) {
      if (!(v.sal > 0) || !(v.anios > 0) || v.anios > 60) return error('Completa sueldo y años.');
      const a = afore(pos(v.saldo), v.sal, entero(v.anios), v.r || 0, pos(v.extra)), b = afore(pos(v.saldo), v.sal, entero(v.anios), v.r || 0, 0), p = x => U.pago(x, Math.pow(1.03, 1 / 12) - 1, 240);
      return salida('Saldo al retiro, en pesos de hoy', a.x, [['Entra cada mes por ley', a.m], ['Aportaciones futuras', a.ap], ['Rendimiento', a.x - a.ap - pos(v.saldo)], ['Pensión estimada por 20 años', p(a.x)], v.extra > 0 && ['Sin tu ahorro voluntario tendrías', b.x]], [`Juntarías <strong>${$f(a.x)}</strong>, para unos ${$f(p(a.x))} al mes durante 20 años.`, v.extra > 0 ? `Tus ${$f(v.extra)} mensuales suman ${$f(a.x - b.x)} al final.` : '']);
    },
    claves: [/afore/], desdeTexto: h => ({ sal: primero(h) })
  });

  J({
    id: 'ahorro-voluntario-afore', prioridad: 11, titulo: 'Ahorro voluntario en la Afore y tu ISR', corto: 'Cuánto te regresa el SAT por ahorrar para el retiro.',
    desc: 'Calcula cuánto ISR recuperas si haces aportaciones voluntarias de largo plazo y las deduces en tu declaración anual.',
    fuentes: [F.lisr, F.isr], ayuda: `Las aportaciones complementarias de retiro se deducen hasta 10% de tus ingresos del año, con tope de 5 UMA anuales (${$f(5 * D.umaAnio)}). Tienen que quedarse hasta los 65 años: si las retiras antes, pagas ISR.`,
    campos: [din('ing', 'Ingresos brutos del año', 360000), din('ap', 'Aportación voluntaria del año', 24000)],
    calcular(v) {
      if (!(v.ing > 0) || !(v.ap > 0)) return error('Completa los dos montos.');
      const d = Math.min(v.ap, v.ing * 0.1, 5 * D.umaAnio), i = U.isrAnio(v.ing) - U.isrAnio(v.ing - d);
      return salida('ISR que recuperas', i, [['Aportación deducible', d], ['Te cuesta en realidad', v.ap - i], ['Ganancia inmediata', i / v.ap * 100, 'pct']], [`Ahorras ${$f(v.ap)} y el SAT te regresa hasta <strong>${$f(i)}</strong>.`, d < v.ap ? `Solo ${$f(d)} son deducibles.` : '']);
    },
    claves: [/voluntari/], desdeTexto: h => ({ ap: primero(h) })
  });

  J({
    id: 'retiro-desempleo-afore', prioridad: 11, titulo: 'Retiro de Afore por desempleo', corto: 'Cuánto puedes sacar y cuántas semanas pierdes.',
    desc: 'Calcula cuánto puedes retirar de tu Afore si te quedaste sin trabajo, por la modalidad A o B, y las semanas cotizadas que se descuentan.',
    fuentes: [FRET, F.lss], ayuda: `Modalidad A: 30 días de tu último salario registrado, con tope de 10 UMA mensuales (${$f(10 * D.umaMes)}). Modalidad B: lo que sea menor entre 90 días de tu salario promedio y 11.5% del saldo. Necesitas 46 días sin empleo y no haber retirado en los últimos cinco años. La A pide tres años con la cuenta abierta; la B, cinco. Se descuentan semanas en proporción a lo que retiras.`,
    campos: [din('sal', 'Último sueldo mensual', 14000), din('saldo', 'Saldo de tu Afore, sin vivienda', 220000), num('sem', 'Semanas cotizadas', 520, 'semanas'), op('mod', 'Modalidad', 'B', [['A', 'A: cuenta de 3 años'], ['B', 'B: cuenta de 5 años']])],
    calcular(v) {
      if (!(v.sal > 0) || !(v.saldo > 0)) return error('Completa sueldo y saldo.');
      const s = v.sal / 30 * factorSDI(1), x = Math.min(v.saldo, v.mod === 'A' ? Math.min(s * 30, 10 * D.umaMes) : Math.min(s * 90, v.saldo * 0.115)), w = pos(v.sem) * x / v.saldo;
      return salida('Puedes retirar', x, [['Saldo que queda', v.saldo - x], ['Semanas que te descuentan', w, 'num'], ['Semanas que te quedan', pos(v.sem) - w, 'num']], [`Sacarías <strong>${$f(x)}</strong> y perderías unas ${n(w, 0)} semanas.`, 'Puedes recuperar las semanas si después regresas el dinero.']);
    },
    claves: [/desemple.*afore|afore.*desemple|retiro por desempleo/], desdeTexto: h => ({ sal: primero(h) })
  });

  J({
    id: 'pension-bienestar', prioridad: 9, titulo: 'Pensión del Bienestar: cuándo y cuánto', corto: 'La fecha desde la que puedes pedirla y el monto.',
    desc: 'Con tu fecha de nacimiento, mira desde cuándo te toca la Pensión del Bienestar de adultos mayores o la de Mujeres Bienestar y cuánto pagan.',
    fuentes: [FBIE], ayuda: `Montos bimestrales de 2026: ${$f(D.bienestar.mayores)} desde los 65 años, ${$f(D.bienestar.mujeres)} para mujeres de 60 a 64 y ${$f(D.bienestar.discapacidad)} por discapacidad permanente. El gobierno anunció un aumento para 2027, pero al 28 de diciembre de 2026 no había publicado los nuevos montos.`,
    campos: [dt('nac', 'Fecha de nacimiento', '1963-04-15'), op('s', 'Eres', 'm', [['m', 'Mujer'], ['h', 'Hombre']]), dt('hoy', 'Calcular a esta fecha', HOY)],
    calcular(v) {
      const a = parse(v.nac), h = parse(v.hoy); if (!a || !h || a > h) return error('Revisa tu fecha de nacimiento.');
      const f = k => new Date(a.getFullYear() + k, a.getMonth(), a.getDate()), f65 = f(65), f60 = f(60), ya = h >= f65, muj = v.s === 'm' && h >= f60, b = D.bienestar, m = ya ? b.mayores : muj ? b.mujeres : 0, prox = v.s === 'm' && !muj ? f60 : f65;
      return salida(m ? 'Te toca cada bimestre' : 'Hoy todavía no te toca', m, [['Por mes', m / 2], ['Por año', m * 6], v.s === 'm' && ['Mujeres Bienestar desde', fecha(f60), 'texto'], ['Adultos mayores desde', fecha(f65), 'texto']], m ? `Ya puedes recibir <strong>${$f(m)}</strong> cada dos meses.${ya ? '' : ` Desde el ${fecha(f65)} pasas a la de adultos mayores, de ${$f(b.mayores)}.`}` : `Puedes pedirla desde el <strong>${fecha(prox)}</strong>.`);
    },
    claves: [/bienestar|65 y mas|adultos? mayor/]
  });

  J({
    id: 'isr-pension', prioridad: 10, titulo: 'ISR de una pensión', corto: 'Cuánto está exento y desde qué monto se paga.',
    desc: 'Revisa si tu pensión del IMSS, del ISSSTE o de la Afore paga ISR y cuánto te descontarían.',
    fuentes: [F.lisr, F.isr], ayuda: `Están exentas 15 UMA por día (${$f(15 * D.uma * 30.4)} al mes), sumando todas tus pensiones. Solo el excedente paga ISR con la tarifa mensual. Usa la UMA vigente hasta el 31 de enero de 2027.`,
    campos: [din('p', 'Suma de tus pensiones al mes', 60000)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe tu pensión.');
      const ex = Math.min(v.p, 15 * D.uma * 30.4), i = isrMes(v.p - ex);
      return salida('ISR al mes', i, [['Parte exenta', ex], ['Parte gravada', v.p - ex], ['Recibes', v.p - i]], i ? `Pagas ISR solo por ${$f(v.p - ex)}: <strong>${$f(i)}</strong> al mes.` : 'Tu pensión está <strong>exenta</strong>: no te deben descontar ISR.');
    },
    claves: [/(isr|impuesto).*pension|pension.*(isr|impuesto)/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'pension-viudez', prioridad: 10, titulo: 'Pensión de viudez y orfandad', corto: 'Cuánto le toca a la familia.',
    desc: 'Calcula la pensión de viudez y de orfandad del IMSS a partir de la pensión que tenía o le correspondía a la persona fallecida.',
    fuentes: [F.lss], ayuda: 'Viudez: 90% de la pensión. Orfandad: 20% por cada hijo menor de 16 años, o hasta 25 si estudia, y 30% si faltan los dos padres. La suma no puede pasar de 100%: si pasa, se reduce a todos por igual.',
    campos: [din('p', 'Pensión mensual de la persona fallecida', 12000), siNo('v', '¿Hay viuda, viudo o pareja?', 'si'), num('h', 'Hijos con derecho', 1)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe la pensión.');
      const viu = v.v === 'si' ? 90 : 0, u = viu ? 20 : 30, h = entero(v.h), s = viu + u * h; if (!s) return error('Indica si hay pareja o hijos con derecho.');
      const k = Math.min(1, 100 / s);
      return salida('Total para la familia', v.p * s * k / 100, [viu && ['Viudez', v.p * viu * k / 100], h && ['Por cada hijo', v.p * u * k / 100], k < 1 && ['Reducción para no pasar de 100%', (1 - k) * 100, 'pct']], [`La familia recibe <strong>${$f(v.p * s * k / 100)}</strong> al mes.`, k < 1 ? 'Cuando un hijo pierde el derecho, el porcentaje de los demás vuelve a subir.' : '']);
    },
    claves: [/viud|orfandad|huerfan/], desdeTexto: h => ({ p: primero(h), h: h.hijos || undefined })
  });

  J({
    id: 'edad-para-pensionarse', prioridad: 10, titulo: '¿Me pensiono a los 60 o a los 65?', corto: 'Lo que pierdes por adelantarte y cuándo se empata.',
    desc: 'Compara cobrar antes una pensión menor contra esperar una mayor, con los porcentajes por edad de la Ley 73.',
    fuentes: [F.lss, F73], ayuda: 'El IMSS paga 75% a los 60 años y suma 5 puntos por año hasta 100% a los 65. El porcentaje queda fijo de por vida. La comparación no toma en cuenta aumentos por inflación, que son iguales en los dos casos, ni las semanas que sumarías si sigues trabajando.',
    campos: [din('p', 'Pensión mensual que te tocaría a los 65', 15000), num('a', 'Edad a la que quieres empezar', 60, 'años')],
    calcular(v) {
      const a = Math.floor(v.a); if (!(v.p > 0) || !(a >= 60) || a > 64) return error('Escribe la pensión y una edad entre 60 y 64.');
      const x = v.p * EDAD[a] / 100, ade = x * 12 * (65 - a), dif = v.p - x, m = ade / dif;
      return salida('Pensión si empiezas antes', x, [['Pierdes cada mes, de por vida', dif], ['Cobras antes de los 65', ade], ['Se empata a los', 65 + m / 12, 'num', 'años']], `Si vives más de <strong>${n(65 + m / 12, 0)} años</strong>, esperar a los 65 deja más dinero.`);
    },
    claves: [/a los 60|a los 65|edad.*pension/], desdeTexto: h => ({ p: h.montos.filter(x => x > 100)[0] })
  });
})();
