/* Costa Rica: Caja, pensión del IVM, ROP y FCL */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, OBRERO, PATRONO, indep, pago, parse, fecha, error, salida, R, din, pct, dt, num, op, siNo, sal, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'jubilacion' }, d));
  /* Cuotas que se le piden a una mujer para pensionarse antes de los 65: [meses de edad, cuotas] (reglamento vigente desde enero de 2024) */
  const MUJER = [[756, 405], [757, 401], [758, 397], [759, 393], [761, 385], [762, 381], [763, 377], [764, 373], [766, 365], [767, 361], [768, 357], [769, 353], [770, 349], [771, 345], [772, 341], [773, 337], [774, 333], [775, 327], [776, 321], [777, 315], [778, 315], [779, 315], [780, 300]];
  const pide = m => m < 756 ? Infinity : MUJER.reduce((q, [e, c]) => m >= e ? c : q, 405);
  const MIN = D.minimos[0][2] * 30;
  /* Cuantía básica: según cuántos salarios mínimos no calificados es el promedio */
  const basica = p => { const k = p / MIN; return k < 2 ? 52.5 : k < 3 ? 51 : k < 4 ? 49.4 : k < 5 ? 47.8 : k < 6 ? 46.2 : k < 8 ? 44.6 : 43; };
  function pension(prom, cuotas, post = 0) {
    const b = basica(prom), ad = Math.max(0, cuotas - 300) * 0.0833, prop = Math.min(1, cuotas / 300);
    const x = prom * (b + ad) / 100 * prop + prom * post * 0.1333 / 100;
    return { b, ad, prop, x, pen: Math.min(D.pension.maxima2025, prop === 1 ? Math.max(x, D.pension.minima) : x) };
  }
  const ayuda = `La pensión sale de tus 300 mejores salarios, actualizados por inflación. Sobre ese promedio se aplica entre 43% y 52,5% (más alto cuanto menor es el salario) y se suma 0,0833% por cada cuota después de la 300. Con 180 a 299 cuotas y 65 años, la pensión es proporcional. El mínimo es de ${$f(D.pension.minima)}. El máximo sin postergación publicado para 2025 era de ${$f(D.pension.maxima2025)}: no encontramos confirmado el de 2027.`;

  T({
    id: 'cuando-me-pensiono', prioridad: 9, titulo: 'Cuándo me puedo pensionar por la Caja', tituloCorto: 'Cuándo me pensiono', corto: 'Edad y cuotas que te faltan.',
    desc: 'Poné tu fecha de nacimiento y tus cuotas, y mirá la primera fecha en que podés pensionarte por el IVM.',
    fuentes: [F.ivm, F.issa], ayuda: 'La regla general es 65 años y 300 cuotas. Las mujeres pueden adelantarla desde los 63 años si tienen más cuotas: 405 a los 63, 357 a los 64, y así hasta los 65. Con 65 años y entre 180 y 299 cuotas hay pensión proporcional. Se supone que seguís cotizando todos los meses.',
    campos: [dt('f', 'Fecha de nacimiento', '1968-06-15'), op('s', 'Sexo registrado en la Caja', 'm', [['m', 'Mujer'], ['h', 'Hombre']]), num('q', 'Cuotas que tenés hoy', 290, 'cuotas', 'Están en tu estudio de cuotas de la Caja.')],
    calcular(v) {
      const f = parse(v.f); if (!f) return error('Elegí tu fecha de nacimiento.'); const h = new Date(), e0 = (h.getFullYear() - f.getFullYear()) * 12 + h.getMonth() - f.getMonth() - (h.getDate() < f.getDate() ? 1 : 0), q0 = entero(v.q);
      const busca = ok => { for (let k = 0; k <= 780; k++) if (ok(e0 + k, q0 + k)) return k; return null; };
      const a = busca((e, q) => e >= 780 && q >= 300 || v.s === 'm' && q >= pide(e)), p = busca((e, q) => e >= 780 && q >= 180); const en = k => new Date(h.getFullYear(), h.getMonth() + k, 1);
      const mes = d => d.toLocaleDateString('es-CR', { month: 'long', year: 'numeric' }), y = e => `${Math.floor(e / 12)} años y ${e % 12} mes${e % 12 === 1 ? '' : 'es'}`;
      return salida('Pensión completa desde', a ? mes(en(a)) : 'ya podés', [['Edad en ese momento', y(e0 + a), 'texto'], ['Cuotas en ese momento', q0 + a, 'num'], a > 0 && ['Te faltan', a, 'num', 'meses'], p < a && ['Pensión proporcional desde', p ? mes(en(p)) : 'ya podés', 'texto']], a ? `Si seguís cotizando, llegás en <strong>${mes(en(a))}</strong>.` : 'Ya cumplís la edad y las cuotas. Pedí tu estudio en la Caja.', { f: 'texto' });
    },
    claves: [/(cuando|edad|cuantas cuotas).*(pension|jubil)/]
  });
  T({
    id: 'pension-ivm', prioridad: 9, titulo: 'Calculadora de pensión de la Caja (IVM)', tituloCorto: 'Pensión de la Caja', corto: 'Cuánto vas a cobrar según tus cuotas.',
    desc: 'Estimá tu pensión por vejez del IVM con el promedio de tus salarios y las cuotas que vas a tener a los 65 años.',
    fuentes: [F.formula, F.issa], ayuda, campos: [din('p', 'Promedio de tus 300 mejores salarios', 700000, 'En valores de hoy.'), num('q', 'Cuotas al pensionarte', 360, 'cuotas')],
    calcular(v) {
      const q = entero(v.q); if (!(v.p > 0)) return error('Escribí tu salario promedio.'); if (q < 180) return error('Con menos de 180 cuotas no hay pensión por vejez del IVM.');
      const r = pension(v.p, q);
      return salida('Pensión por mes', r.pen, [['Cuantía básica', r.b, 'pct'], r.ad && ['Por cuotas extra', r.ad, 'pct'], r.prop < 1 && ['Proporción por cuotas', r.prop * 100, 'pct'], ['Contra tu promedio', r.pen / v.p * 100, 'pct'], ['En el año, con aguinaldo', r.pen * 13]], [`Cobrarías cerca de <strong>${$f(r.pen)}</strong> por mes, más lo del ROP.`, r.x < D.pension.minima && r.prop === 1 ? 'La cuenta da menos que el mínimo, así que se paga la pensión mínima.' : r.prop < 1 ? 'Es una pensión proporcional, por no llegar a 300 cuotas.' : '']);
    },
    claves: [/pension(?!.*(aliment|viud|anticip|poster|contribut))|\bivm\b|jubilacion/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'pension-anticipada', prioridad: 14, titulo: 'Pensión anticipada para mujeres', tituloCorto: 'Pensión anticipada', corto: 'Cuotas que se piden a cada edad.',
    desc: 'Mirá cuántas cuotas hacen falta para que una mujer se pensione entre los 63 y los 65 años, y si ya las tenés.',
    fuentes: [F.ivm], ayuda: 'Desde enero de 2024 solo las mujeres pueden adelantar la pensión, desde los 63 años. A los 63 se piden 405 cuotas y el número baja mes a mes hasta 300 a los 65.', campos: [num('y', 'Años cumplidos', 63, 'años'), num('m', 'Meses', 6, 'meses'), num('q', 'Cuotas que tenés', 370, 'cuotas')],
    calcular(v) { const e = entero(v.y) * 12 + Math.min(11, entero(v.m)); if (e < 756) return error('La pensión anticipada empieza a los 63 años.'); const c = pide(e), d = c - entero(v.q); return salida('Cuotas que se piden', c, [['Las que tenés', entero(v.q), 'num'], [d > 0 ? 'Te faltan' : 'Te sobran', Math.abs(d), 'num']], d > 0 ? `Te faltan <strong>${d} cuotas</strong> a esta edad. Cada mes que cotizás sumás una y además baja el requisito.` : 'Ya cumplís el requisito para esta edad.', { f: 'num', u: 'cuotas' }); },
    claves: [/(anticip|adelant).*(pension|jubil)|pension anticipada/]
  });
  T({
    id: 'postergar-pension', prioridad: 17, titulo: 'Pensionarte ahora o esperar', corto: 'Cuánto sube la pensión si postergás.',
    desc: 'Compará tu pensión si te retirás a los 65 con la que tendrías trabajando más tiempo, y cuánto tardás en recuperar lo que no cobraste.',
    fuentes: [F.formula], ayuda: 'Seguir trabajando suma 0,0833% por cada cuota extra y otro 0,1333% por cada mes de postergación, con un límite en el reglamento. No se cuenta el salario que ganás mientras tanto.', campos: [din('p', 'Promedio de tus 300 mejores salarios', 700000), num('q', 'Cuotas a los 65 años', 340, 'cuotas'), num('m', 'Meses que pensás esperar', 24, 'meses')],
    calcular(v) { const q = entero(v.q), m = entero(v.m); if (!(v.p > 0 && m)) return error('Completá el salario y los meses.'); if (q < 300) return error('Para postergar hacen falta al menos 300 cuotas.'); const a = pension(v.p, q).pen, b = pension(v.p, q + m, m).pen, d = b - a; return salida('Pensión si esperás', b, [['Pensión a los 65', a], ['Cobrás de más por mes', d], ['Dejás de cobrar mientras esperás', a * m], d > 0 && ['Lo recuperás en', a * m / d / 12, 'num', 'años']], `Esperar ${m} meses sube tu pensión <strong>${$f(d)}</strong> por mes.`); },
    claves: [/poster(g|c)|esperar.*(pension|jubil)/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'pension-por-muerte', prioridad: 18, titulo: 'Pensión por viudez y orfandad', corto: 'Cuánto recibe la familia.',
    desc: 'Estimá cuánto cobran la pareja y los hijos de una persona pensionada o asegurada del IVM que falleció.',
    fuentes: [F.issa], ayuda: 'La pareja recibe 70% de la pensión si tiene 60 años o más o es inválida, 60% entre 50 y 59, y 50% con menos de 50. Cada hijo menor de 18, o de 25 si estudia, recibe 30%; 60% si es huérfano de padre y madre. Entre todos no pueden pasar del 100%.', campos: [din('p', 'Pensión que cobraba o le correspondía', 350000), op('e', 'Edad de la pareja', '60', [['70', '60 o más'], ['60', '50 a 59'], ['50', 'Menos de 50'], ['0', 'Sin pareja']]), num('h', 'Hijos con derecho', 1, 'hijos')],
    calcular(v) { if (!(v.p > 0)) return error('Escribí la pensión.'); const a = +v.e, b = entero(v.h) * (a ? 30 : 60); if (!(a + b)) return error('Indicá al menos un beneficiario.'); const k = Math.min(1, 100 / (a + b)); return salida('Entre todos reciben', v.p * (a + b) * k / 100, [a && ['La pareja', v.p * a * k / 100], b && ['Los hijos', v.p * b * k / 100], k < 1 && ['Se ajusta a', 100, 'pct']], k < 1 ? 'La suma pasa del 100%, así que cada parte baja en proporción.' : `Reciben el <strong>${n(a + b)}%</strong> de la pensión.`); },
    claves: [/viud|orfandad|huerfan/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'pension-rnc', prioridad: 19, titulo: 'Pensión del Régimen No Contributivo', tituloCorto: 'Régimen No Contributivo', corto: 'Monto y comparación con lo cotizado.',
    desc: 'Mirá cuánto se cobra de pensión del Régimen No Contributivo y cuánto falta para cubrir los gastos básicos.',
    fuentes: [{ t: 'Surcos: montos de pensión vigentes, diciembre de 2026', url: 'https://surcosdigital.com/acss-exige-a-la-ccss-reajustar-las-pensiones-del-ivm-y-del-regimen-no-contributivo/' }, { t: 'INEC: Encuesta de Hogares 2026', url: 'https://stinecdtiprod01.blob.core.windows.net/inec/admin.inec.cr/2026-10/reenaho2026.pdf' }], ayuda: `Es para personas en pobreza sin pensión de otro régimen: adultos mayores de 65, personas con invalidez, viudas y huérfanos. El monto básico es de ${$f(D.pension.rnc)} y no cambia desde 2019. La línea de pobreza de junio de 2026 es de ${$f(124964)} por persona en zona urbana y ${$f(97181)} en zona rural.`,
    campos: [op('z', 'Zona', 'u', [['u', 'Urbana'], ['r', 'Rural']]), din('o', 'Otros ingresos por mes', 0)],
    calcular(v) { const l = v.z === 'u' ? 124964 : 97181, t = D.pension.rnc + pos(v.o), d = l - t; return salida('Pensión por mes', D.pension.rnc, [['Con tus otros ingresos', t], ['Línea de pobreza', l], [d > 0 ? 'Falta para llegar' : 'Por encima', Math.abs(d)], ['En el año, con aguinaldo', D.pension.rnc * 13]], `La pensión cubre el <strong>${n(D.pension.rnc / l * 100, 0)}%</strong> de la línea de pobreza de tu zona.`); },
    claves: [/no contributiv|\brnc\b/]
  });
  T({
    id: 'cuotas-de-la-caja', prioridad: 12, titulo: 'Cuotas de la Caja: trabajador y patrono', tituloCorto: 'Cuotas de la Caja', corto: 'Cuánto pone cada uno en 2027.',
    desc: 'Mirá cuánto se paga a la Caja y a las demás instituciones por un salario, y cuánto pone cada parte.',
    fuentes: [F.cargas], ayuda: `En 2027 siguen los porcentajes de 2026: ${n(OBRERO)}% el trabajador y ${n(PATRONO)}% el patrono. El aporte a la pensión vuelve a subir en 2029.`, campos: [sal(500000)],
    calcular(v) { if (!(v.sal > 0)) return error('Escribí el salario.'); const x = p => v.sal * p / 100; return salida('Total por mes', x(OBRERO + PATRONO), [['Trabajador: salud (5,5%)', x(5.5)], ['Trabajador: pensión (4,33%)', x(4.33)], ['Trabajador: Banco Popular (1%)', x(1)], ['Patrono: salud (9,25%)', x(9.25)], ['Patrono: pensión (5,58%)', x(5.58)], ['Patrono: otras instituciones (7,25%)', x(7.25)], ['Patrono: protección al trabajador (4,75%)', x(4.75)]], `Al trabajador le rebajan <strong>${$f(x(OBRERO))}</strong> y el patrono pone <strong>${$f(x(PATRONO))}</strong>.`, { barra: [['Trabajador', x(OBRERO), COR.a], ['Patrono', x(PATRONO), COR.b]] }); },
    claves: [/cuotas?.*(caja|ccss)|(caja|ccss).*(cuota|rebaj|aporte)|cargas sociales/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'caja-independiente', prioridad: 10, titulo: 'Cuota de la Caja para independientes', tituloCorto: 'Caja para independientes', corto: 'Por tramo de ingreso, salud y pensión.',
    desc: 'Calculá cuánto paga por mes a la Caja un trabajador independiente según su ingreso neto.',
    fuentes: [F.indep, { t: 'Cálculo de cargas para independientes 2026', url: 'https://github.com/fabian7593/CRTaxes2026' }], ayuda: `Es la escala de 2026: la de 2027 todavía no la encontramos publicada. El porcentaje sube por tramos y se aplica a todo el ingreso, no solo a la parte que pasa. Hay una base mínima: ${$f(D.baseSem)} para salud y ${$f(D.baseIvm)} para pensión. El ingreso es lo que facturás menos los gastos necesarios para la actividad.`,
    campos: [din('i', 'Ingreso neto por mes', 600000)],
    calcular(v) { if (!(v.i > 0)) return error('Escribí tu ingreso.'); const r = indep(v.i), s = D.indep.find(e => e[0] > v.i); return salida('Cuota por mes', r.total, [[`Salud (${n(r.ps)}%)`, r.sem], [`Pensión (${n(r.pi)}%)`, r.ivm], ['Parte de tu ingreso', r.total / v.i * 100, 'pct'], ['En el año', r.total * 12]], [`Pagarías <strong>${$f(r.total)}</strong> por mes.`, s ? `Desde ${$f(s[0])} el porcentaje total sube a ${n(s[1] + s[2])}%.` : '']); },
    claves: [/independiente.*(caja|cuota)|(caja|cuota).*independiente/], desdeTexto: h => ({ i: primero(h) })
  });
  T({
    id: 'seguro-voluntario', prioridad: 15, titulo: 'Seguro voluntario de la Caja', corto: 'Cuánto cuesta si no trabajás.',
    desc: 'Mirá cuánto se paga por asegurarse de forma voluntaria en la Caja según el ingreso de referencia.',
    fuentes: [F.indep], ayuda: 'Es para quien no tiene trabajo asalariado ni independiente. La cuota se calcula con la misma escala de independientes, sobre el ingreso que la Caja toma como referencia tras un estudio. Valores de 2026.', campos: [din('i', 'Ingreso de referencia por mes', 346789), siNo('p', '¿Solo salud?')],
    calcular(v) { if (!(v.i > 0)) return error('Escribí el ingreso.'); const r = indep(v.i), t = v.p === 'si' ? r.sem : r.total; return salida('Cuota por mes', t, [['Salud', r.sem], v.p !== 'si' && ['Pensión', r.ivm], ['En el año', t * 12]], `Pagarías cerca de <strong>${$f(t)}</strong> por mes.`); },
    claves: [/seguro voluntario|asegurar(me|se)/], desdeTexto: h => ({ i: primero(h) })
  });
  const crece = (ini, mes, i, k) => i ? ini * Math.pow(1 + i, k) + mes * (Math.pow(1 + i, k) - 1) / i : ini + mes * k;
  T({
    id: 'saldo-rop', prioridad: 13, titulo: 'Cuánto vas a juntar en el ROP', tituloCorto: 'Saldo del ROP', corto: 'Tu pensión complementaria al retirarte.',
    desc: 'Proyectá cuánto vas a tener en el Régimen Obligatorio de Pensiones y qué mensualidad podría darte.',
    fuentes: [F.cargas, { t: 'BAC Pensiones: modalidades de retiro del ROP', url: 'https://www.baccredomatic.com/sites/default/files/2026-09/Modalidades%20Retiro%20del%20ROP%201.pdf' }], ayuda: 'Al ROP va cada mes el 4,25% de tu salario bruto. El rendimiento va después de restar inflación: así el resultado está en plata de hoy. La mensualidad reparte el saldo en los años que elijas; las modalidades reales la recalculan cada año o cada tres años.',
    campos: [sal(700000), din('s', 'Saldo que tenés hoy', 4000000), num('y', 'Años hasta pensionarte', 20, 'años'), pct('r', 'Rendimiento anual sobre la inflación', 4), num('k', 'Años en que repartís el saldo', 20, 'años')],
    calcular(v) { if (!(v.sal > 0 && v.y > 0 && v.k > 0)) return error('Completá salario y años.'); const i = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1, a = v.sal * 0.0425, t = crece(pos(v.s), a, i, v.y * 12), m = pago(t, i, v.k * 12); return salida('Saldo al retirarte', t, [['Aporte por mes', a], ['Lo que aportás en total', pos(v.s) + a * v.y * 12], ['Rendimientos', t - pos(v.s) - a * v.y * 12], ['Mensualidad aproximada', m]], `Juntarías cerca de <strong>${$f(t)}</strong> en plata de hoy, unos ${$f(m)} por mes durante ${n(v.k)} años.`); },
    claves: [/\brop\b|complementaria/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'fcl', prioridad: 16, titulo: 'Fondo de Capitalización Laboral (FCL)', tituloCorto: 'FCL', corto: 'Cuánto tenés y cuándo lo retirás.',
    desc: 'Calculá cuánto se junta en tu Fondo de Capitalización Laboral y cuándo podés retirarlo.',
    fuentes: [F.cargas], ayuda: 'El patrono deposita cada mes 1,5% de tu salario. Podés retirarlo cuando termina la relación laboral, o cada cinco años si seguís con el mismo patrono.', campos: [sal(500000), num('m', 'Meses de aporte', 60, 'meses'), pct('r', 'Rendimiento anual', 4)],
    calcular(v) { const m = entero(v.m); if (!(v.sal > 0 && m)) return error('Completá salario y meses.'); const i = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1, a = v.sal * 0.015, t = crece(0, a, i, m); return salida('Tenés en el fondo', t, [['Aporte por mes', a], ['Rendimientos', t - a * m]], [`Juntás cerca de <strong>${$f(t)}</strong>.`, m >= 60 ? 'Ya cumplís los cinco años para retirarlo sin dejar tu trabajo.' : `Te faltan ${60 - m} meses para retirarlo sin dejar tu trabajo.`]); },
    claves: [/\bfcl\b|capitalizacion laboral/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'ahorro-retiro', prioridad: 21, titulo: 'Cuánto ahorrar para completar tu pensión', tituloCorto: 'Ahorro para el retiro', corto: 'Lo que falta entre la pensión y tus gastos.',
    desc: 'Calculá cuánto tenés que ahorrar por mes para cubrir la diferencia entre tu pensión y lo que querés gastar.',
    fuentes: [F.formula], ayuda: 'El rendimiento va después de restar inflación, así que todo está en plata de hoy.', campos: [din('g', 'Lo que querés gastar por mes', 700000), din('p', 'Pensión esperada, con ROP', 450000), num('y', 'Años hasta pensionarte', 20, 'años'), num('k', 'Años de retiro a cubrir', 20, 'años'), pct('r', 'Rendimiento anual sobre la inflación', 3)],
    calcular(v) { const d = pos(v.g) - pos(v.p); if (!(v.y > 0 && v.k > 0)) return error('Completá los años.'); const i = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1, M = v.k * 12, t = d > 0 ? (i ? d * (1 - Math.pow(1 + i, -M)) / i : d * M) : 0, a = i ? t * i / (Math.pow(1 + i, v.y * 12) - 1) : t / (v.y * 12); return salida('Ahorro por mes', a, [['Te falta por mes', pos(d)], ['Tenés que juntar', t]], d > 0 ? `Ahorrá <strong>${$f(a)}</strong> por mes durante ${n(v.y)} años.` : 'Tu pensión ya cubre lo que querés gastar.'); },
    claves: [/ahorr.*(retiro|pension|vejez)/]
  });
})();
