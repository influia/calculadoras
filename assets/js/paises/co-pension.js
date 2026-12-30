/* Colombia: pensión y seguridad social */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, F, saludTrab, saludInd, fsp, entero, pos, parse, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, notaLey, seguridad } = U;
  const P = d => R(Object.assign({ cat: 'jubilacion' }, d)), primero = h => h.montos[0];
  const sexo = op('s', 'Sexo en tu documento', 'm', [['m', 'Mujer'], ['h', 'Hombre']]);
  const pide = (s, y) => s === 'h' ? 1300 : D.semanasMujer[Math.max(2026, Math.min(2036, y))];
  const FSEM = { t: 'Semanas para la pensión de las mujeres', url: 'https://www.perezlesmesabogados.com/blog/semanas-para-pension-de-vejez-mujeres-2026-y-2027/' };
  const FTASA = { t: 'Cómo se calcula la tasa de reemplazo', url: 'https://www.gerencie.com/guia-pensiones/tasa-de-reemplazo' };
  const semanaSalario = 'Un año completo de aportes son unas 51,4 semanas.';

  P({
    id: 'cuanto-falta-para-pensionarme', prioridad: 10, titulo: '¿Cuánto me falta para pensionarme?', corto: 'Edad y semanas en Colpensiones.',
    desc: 'Con tu fecha de nacimiento y tus semanas cotizadas, mira en qué año cumplirías los requisitos para pensionarte en Colpensiones.',
    fuentes: [FSEM, F.reforma], ayuda: `Edad: 57 años las mujeres y 62 los hombres. Semanas: 1.300 los hombres. Para las mujeres bajan 25 por año: ${D.semanasMujer[2027]} en 2027 hasta 1.000 en 2036. ${semanaSalario}`,
    campos: [sexo, dt('nac', 'Fecha de nacimiento', '1972-05-10'), num('w', 'Semanas cotizadas', 900, 'semanas'), num('c', 'Meses que cotizas al año', 12, 'meses')],
    calcular(v) {
      const d = parse(v.nac); if (!d || !(v.w >= 0)) return error('Completa fecha y semanas.');
      const e = v.s === 'h' ? 62 : 57, cumple = new Date(d.getFullYear() + e, d.getMonth(), d.getDate()), hoy = new Date(2027, 0, 1), porAnio = Math.min(12, pos(v.c)) * 30 / 7; let f = cumple > hoy ? cumple : hoy, k = 0;
      const en = x => v.w + Math.max(0, x - hoy) / 31557600000 * porAnio;
      while (en(f) < pide(v.s, f.getFullYear()) && k++ < 720) f = new Date(f.getFullYear(), f.getMonth() + 1, f.getDate());
      if (k >= 720) return error('Con esos aportes no alcanzas las semanas. Prueba con más meses cotizados al año.');
      const ya = f <= hoy;
      return salida(ya ? 'Ya cumples' : 'Te pensionarías hacia', ya ? 'los dos requisitos' : fecha(f), [['Cumples la edad', fecha(cumple), 'texto'], ['Semanas que te pedirían', pide(v.s, f.getFullYear()), 'entero'], ['Semanas que tendrías', en(f), 'entero'], ['Edad en ese momento', (f - d) / 31557600000, 'num', 'años']], [k ? 'Lo que te frena son las semanas, no la edad.' : ya ? 'Pide tu historia laboral y confirma que estén todas las semanas.' : 'Llegas con las semanas completas: solo falta cumplir la edad.', v.s === 'm' ? 'Cada año que pasa te piden 25 semanas menos, hasta 2036.' : ''], { f: 'texto' });
    },
    claves: [/(falta|cuando).*pension|pensionarme|edad.*pension/]
  });

  P({
    id: 'mesada-colpensiones', prioridad: 11, titulo: 'Cuánto sería mi pensión en Colpensiones', corto: 'La mesada según tu promedio y tus semanas.',
    desc: 'Calcula tu mesada en Colpensiones con el promedio de tus salarios de los últimos 10 años y las semanas que tengas.',
    fuentes: [FTASA, F.sm], ayuda: `Tasa inicial = 65,5 − 0,5 × (promedio ÷ salario mínimo), con un piso de 55%. Por cada 50 semanas después de las 1.300 se suman 1,5 puntos, hasta un máximo de 80%. La mesada no puede ser menor a un salario mínimo ni mayor a 25. El promedio se actualiza con la inflación. Para las mujeres seguimos el criterio de Colpensiones, que cuenta el aumento desde 1.300.`,
    campos: [din('p', 'Promedio de tus salarios de los últimos 10 años', 4000000), num('w', 'Semanas al pensionarte', 1500, 'semanas'), sexo],
    calcular(v) {
      if (!(v.p > 0) || !(v.w > 0)) return error('Completa los datos.');
      const min = pide(v.s, 2027); if (v.w < min) return error(`En 2027 te piden ${n(min)} semanas. Con menos puedes pedir la devolución de tus aportes o seguir cotizando.`);
      const s = v.p / D.sm, r0 = Math.max(55, 65.5 - 0.5 * s), g = Math.floor(Math.max(0, v.w - 1300) / 50), r = Math.min(80, r0 + g * 1.5), c = v.p * r / 100, x = Math.max(D.sm, Math.min(25 * D.sm, c)), sal = x <= D.sm ? 4 : x <= 3 * D.sm ? 10 : 12;
      return salida('Mesada estimada', x, [['Tasa inicial', r0, 'pct'], ['Puntos por semanas de más', r - r0, 'num'], ['Tasa final', r, 'pct'], ['Descuento de salud', -x * sal / 100], ['Recibes al mes', x * (1 - sal / 100)]], [`Tu pensión sería de <strong>${$f(x)}</strong>, el ${n(x / v.p * 100, 0)}% de tu promedio.`, c < D.sm ? 'La cuenta da menos del mínimo, así que te pagan un salario mínimo.' : '', 'Se pagan 13 mesadas al año.']);
    },
    claves: [/cuanto.*(pension|mesada)|mesada|tasa de reemplazo/], desdeTexto: h => ({ p: primero(h) })
  });

  P({
    id: 'regimen-de-transicion', prioridad: 9, titulo: '¿Estoy en el régimen de transición?', corto: 'Si te aplica la ley anterior o la reforma.',
    desc: 'Revisa con tus semanas si conservas las reglas de la Ley 100 o si te aplica la reforma pensional desde abril de 2027.',
    fuentes: [F.reforma, { t: 'Qué decidió la Corte en la sentencia C-264 de 2026', url: 'https://e7.legal/reforma-pensional-que-decidio-la-corte-en-la-sentencia-c-264-de-2026/' }], ayuda: 'La Ley 2381 de 2024 empieza el 1 de abril de 2027. A esa fecha conservan las reglas anteriores las mujeres con 750 semanas o más y los hombres con 900 o más. El plazo especial para cambiarse de fondo venció el 16 de julio de 2026.',
    campos: [sexo, num('w', 'Semanas cotizadas hoy', 720, 'semanas'), siNo('c', '¿Sigues cotizando cada mes?', 'si')],
    calcular(v) {
      if (!(v.w >= 0)) return error('Escribe tus semanas.');
      const m = v.s === 'h' ? 900 : 750, w = v.w + (v.c === 'si' ? 13 : 0), ok = w >= m;
      return salida('Reglas que te aplican', ok ? 'Las anteriores (Ley 100)' : 'La reforma (Ley 2381)', [['Semanas al 1 de abril de 2027', w, 'entero'], ['Semanas que piden', m, 'entero'], [ok ? 'Te sobran' : 'Te faltan', Math.abs(w - m), 'entero']], ok ? 'Quedas en el régimen de transición: te pensionas con las condiciones de la Ley 100.' : 'Desde abril tus aportes hasta 2,3 salarios mínimos van a Colpensiones y el resto a un fondo privado.', { f: 'texto' });
    },
    claves: [/transicion|(aplica|afecta).*reforma pension/]
  });

  P({
    id: 'reforma-pensional', prioridad: 10, titulo: 'Reforma pensional: a dónde va tu aporte', corto: 'Cuánto a Colpensiones y cuánto a tu fondo.',
    desc: 'Desde abril de 2027 tu aporte se reparte entre Colpensiones y un fondo privado. Mira cuánto va a cada uno.',
    fuentes: [F.ley2381, F.reforma], ayuda: `La cotización sigue en 16%: 12% la empresa y 4% tú. Lo que ganas hasta 2,3 salarios mínimos (${$f(2.3 * D.sm)}) cotiza en Colpensiones. El resto, hasta 25 salarios mínimos, en el fondo de ahorro individual que elijas. No aplica a quien está en transición.`,
    campos: [din('s', 'Sueldo o base de cotización', 7000000)],
    calcular(v) {
      if (!(v.s >= D.sm)) return error(`La base mínima es ${$f(D.sm)}.`);
      const b = Math.min(v.s, 25 * D.sm), a = Math.min(b, 2.3 * D.sm), c = b - a, f = b * fsp(b, true) / 100;
      return salida('A Colpensiones cada mes', a * 0.16, [['Base en Colpensiones', a], ['Base en el fondo privado', c], ['Aporte al fondo privado', c * 0.16], ['De todo eso, lo que pagas tú', b * 0.04], f && ['Fondo de solidaridad, también tuyo', f]], c ? `De tu aporte de ${$f(b * 0.16)}, <strong>${$f(a * 0.16)}</strong> van a Colpensiones y ${$f(c * 0.16)} a tu cuenta individual.` : 'Todo tu aporte va a Colpensiones, porque ganas menos de 2,3 salarios mínimos.', { barra: [['Colpensiones', a * 0.16, COR.a], ['Fondo privado', c * 0.16, COR.d]] });
    },
    claves: [/reforma pension|\baccai\b/], desdeTexto: h => ({ s: primero(h) })
  });

  P({
    id: 'fondo-de-solidaridad-pensional', prioridad: 10, titulo: 'Fondo de Solidaridad Pensional 2027', corto: 'El aporte extra desde cuatro salarios mínimos.',
    desc: 'Calcula el aporte al Fondo de Solidaridad Pensional y mira cuánto sube desde abril de 2027.',
    fuentes: [F.ley2381, F.nomina], ayuda: `Lo pagan los trabajadores con base de cuatro salarios mínimos (${$f(4 * D.sm)}) o más. Hasta marzo va de 1% a 2%. Desde el 1 de abril de 2027 la Ley 2381 lo sube: 1,5% desde 4 salarios, 1,8% desde 7, 2,5% desde 11, 2,8% de 19 a 20 y 3% por encima de 20.`,
    campos: [din('s', 'Sueldo o base de cotización', 9000000)],
    calcular(v) {
      if (!(v.s > 0)) return error('Escribe tu sueldo.');
      const b = Math.min(v.s, 25 * D.sm), a = b * fsp(b) / 100, c = b * fsp(b, true) / 100;
      return salida('Desde abril pagas al mes', c, [['Tarifa desde abril', fsp(b, true), 'pct'], ['Hasta marzo pagas', a], ['Tarifa hasta marzo', fsp(b), 'pct'], ['Diferencia al mes', c - a]], c ? `Tu aporte sube <strong>${$f(c - a)}</strong> al mes desde abril.` : `No te toca: empieza en ${$f(4 * D.sm)}.`);
    },
    claves: [/solidaridad/], desdeTexto: h => ({ s: primero(h) })
  });

  P({
    id: 'pension-neta', prioridad: 9, titulo: 'Descuentos de una pensión', corto: 'Cuánto recibes después de salud y solidaridad.',
    desc: 'Calcula cuánto te llega de tu mesada después del descuento de salud y del fondo de solidaridad en 2027.',
    fuentes: [{ t: 'Salud de pensionados: tarifas de 2027', url: 'https://actualicese.com/aporte-salud-pensionados/' }, F.ley2381], ayuda: `Salud: 4% si la mesada es de un salario mínimo, 10% hasta tres (${$f(3 * D.sm)}) y 12% por encima. Solidaridad: 1% de más de 10 a 20 salarios y 2% desde ahí. El porcentaje se aplica a toda la mesada. Las pensiones no pagan renta hasta 1.000 UVT al mes.`,
    campos: [din('m', 'Mesada antes de descuentos', 2800000)],
    calcular(v) {
      if (!(v.m >= D.sm - 1)) return error(`En 2027 ninguna pensión puede ser menor a ${$f(D.sm)}.`);
      const k = v.m / D.sm, t = k <= 1.000001 ? 4 : k <= 3 ? 10 : 12, s = k > 20 ? 2 : k > 10 ? 1 : 0, x = v.m * (1 - (t + s) / 100);
      return salida('Recibes al mes', x, [[`Salud (${t}%)`, -v.m * t / 100], s && [`Solidaridad (${s}%)`, -v.m * s / 100], ['En el año, con 13 mesadas', x * 12 + v.m]], `De ${$f(v.m)} te llegan <strong>${$f(x)}</strong>. La mesada 13 no tiene descuento de salud.`);
    },
    claves: [/(descuento|salud).*pension|pension.*(descuento|salud|neta)|pensionado/], desdeTexto: h => ({ m: primero(h) })
  });

  const RIESGO = [['1', 'I: oficina, comercio'], ['2', 'II: bajo'], ['3', 'III: medio'], ['4', 'IV: alto, transporte'], ['5', 'V: máximo, construcción']];
  P({
    id: 'seguridad-social-independiente', prioridad: 11, titulo: 'Seguridad social de independientes 2027', corto: 'Salud, pensión y ARL sobre 40% del ingreso.',
    desc: 'Calcula cuánto pagas de salud, pensión y ARL en la PILA si trabajas por tu cuenta o por prestación de servicios.',
    fuentes: [F.ley, F.nomina, F.arl], ayuda: `La base es 40% de lo que cobras, entre un salario mínimo (${$f(D.sm)}) y 25. Salud: 12,5% hasta tres salarios de base, 13% hasta cuatro, 13,5% hasta diez y 14% por encima. Pensión: 16%. En riesgos IV y V la ARL la paga quien te contrata. Desde el 1 de abril de 2027 el contratante retiene estos aportes y los paga por ti. ${notaLey}`,
    campos: [din('h', 'Ingresos del mes, sin IVA', 5000000), op('r', 'Clase de riesgo', '1', RIESGO), siNo('p', '¿Ya eres pensionado?')],
    calcular(v) {
      if (!(v.h > 0)) return error('Escribe tus ingresos.');
      if (v.h < D.sm) return error('Si ganas menos de un salario mínimo al mes no estás obligado a cotizar como independiente. Pregunta por el piso de protección social.');
      const x = seguridad(v.h, v.r), pen = v.p === 'si' ? 0 : x.pension + x.fsp, arl = +v.r > 3 ? 0 : x.arl, t = x.salud + pen + arl;
      return salida('Pagas al mes', t, [['Base de cotización', x.ibc], [`Salud (${n(saludInd(x.ibc), 1)}%)`, x.salud], pen && ['Pensión', x.pension], pen && x.fsp && ['Fondo de solidaridad', x.fsp], [+v.r > 3 ? 'ARL, a cargo de quien te contrata' : 'ARL', x.arl], ['Te queda', v.h - t]], [`Se te van <strong>${$f(t)}</strong>, el ${n(t / v.h * 100, 1)}% de lo que cobras.`, v.h * 0.4 < D.sm ? 'Cotizas sobre el salario mínimo, porque el 40% de tu ingreso queda por debajo.' : '']);
    },
    claves: [/(seguridad social|planilla|\bpila\b|cotiza).*(independ|contratista)?|independiente/], desdeTexto: h => ({ h: primero(h) })
  });

  P({
    id: 'semanas-cotizadas', prioridad: 9, titulo: 'Convertir años de trabajo en semanas', corto: 'Y cuánto cuesta cada semana que falta.',
    desc: 'Pasa años y meses de trabajo a semanas cotizadas y mira cuánto te costaría completar las que faltan.',
    fuentes: [FSEM, F.sm], ayuda: `Cada mes cotizado cuenta 30 días y cada semana son 7. ${semanaSalario} El costo se calcula cotizando sobre un salario mínimo como independiente: 16% de pensión y 12,5% de salud.`,
    campos: [num('a', 'Años cotizados', 18, 'años'), num('m', 'Meses', 6, 'meses'), sexo],
    calcular(v) {
      const w = (pos(v.a) * 12 + pos(v.m)) * 30 / 7, t = pide(v.s, 2027), f = Math.max(0, t - w), me = Math.ceil(f * 7 / 30), c = D.sm * 0.285;
      return salida('Semanas cotizadas', w, [['Te piden en 2027', t, 'entero'], ['Te faltan', f, 'entero'], f && ['Meses de aportes que faltan', me, 'entero'], f && ['Costo mensual como independiente', c]], f ? `Te faltan unas <strong>${n(Math.ceil(f), 0)} semanas</strong>: ${n(me / 12, 1)} años de aportes.` : 'Ya tienes las semanas que piden en 2027.', { f: 'entero' });
    },
    claves: [/semanas (cotizad|de pension)|cuantas semanas/]
  });

  P({
    id: 'ahorro-en-pension-voluntaria', prioridad: 9, titulo: 'Pensión voluntaria y AFC: cuánto ahorras en renta', corto: 'El beneficio de impuestos en 2027.',
    desc: 'Mira cuánto impuesto de renta te ahorras si aportas a un fondo de pensión voluntaria o a una cuenta AFC.',
    fuentes: [F.ley, F.renta, { t: 'Rentas exentas de personas naturales', url: 'https://siemprealdia.co/colombia/impuestos/rentas-exentas-en-personas-naturales/' }], ayuda: `Estos aportes no pagan renta hasta 30% del ingreso y 3.800 UVT al año, pero comparten el tope general: 40% del ingreso y 1.180 UVT en 2027. El dinero debe quedarse 10 años, o usarse para vivienda, para conservar el beneficio. ${U.notaUVT}`,
    campos: [din('s', 'Sueldo mensual', 12000000), din('a', 'Aporte voluntario al mes', 1000000)],
    calcular(v) {
      if (!(v.s > 0) || !(v.a > 0)) return error('Completa los dos valores.');
      const ing = v.s * 13, ap = U.aportes(v.s).total * 12, a = Math.min(v.a * 12, ing * 0.3, 3800 * D.uvt), x = U.renta(2027, { ing, ap }), y = U.renta(2027, { ing, ap, ded: a }), h = x.imp - y.imp;
      return salida('Ahorro de renta en el año', h, [['Aporte del año', v.a * 12], ['Renta sin aportar', x.imp], ['Renta con el aporte', y.imp], ['Tope de rebajas en 2027', y.p.tope * D.uvt]], h > 1 ? `Por aportar ${$f(v.a * 12)} pagas <strong>${$f(h)}</strong> menos de impuesto.` : 'Con este ingreso el aporte no baja tu impuesto: ya llegaste al tope de rebajas o no pagas renta.');
    },
    claves: [/voluntari|\bafc\b/], desdeTexto: h => ({ s: h.montos[0], a: h.montos[1] })
  });
})();
