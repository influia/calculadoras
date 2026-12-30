/* Paraguay: IPS, jubilación y pensiones */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, F, entero, pos, parse, mensual, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const MIN = D.sm * 0.33, TOPE = D.sm * 10, acotar = x => Math.min(TOPE, Math.max(MIN, x));
  const prom = (v = 5000000) => din('p', 'Promedio de tus sueldos con aporte', v, 'Lo calculás con la calculadora del promedio.');
  const edad = (v = 60) => num('e', 'Edad', v, 'años'), aportes = (v = 25) => num('a', 'Años de aporte al IPS', v, 'años');
  const conProm = h => ({ p: primero(h) });
  const F_VOL = { t: 'Skilio: aporte voluntario al IPS', url: 'https://skilio.com/calculadoras/aporte-ips-voluntario-paraguay/' };
  const F_ADU = { t: 'La Nación: pensión para adultos mayores', url: 'https://www.lanacion.com.py/negocios/2026/07/16/adultos-mayores-extranjeros-con-residencia-permanente-tambien-pueden-acceder-a-la-pension/' };
  /* Porcentaje del promedio: ordinaria, anticipada y proporcional */
  function derecho(e, a) {
    if (e >= 60 && a >= 25) return { t: 'Ordinaria', k: 100 };
    if (e >= 55 && a >= 30) return { t: 'Anticipada', k: Math.min(96, 80 + 4 * (Math.floor(e) - 55)) };
    if (e >= 65 && a >= 15) return { t: 'Proporcional', k: Math.min(96, 60 + 4 * (Math.floor(a) - 15)) };
    return null;
  }
  const cuando = (e, a) => { for (let k = 0; k <= 60; k += 1 / 12) if (derecho(e + k + 1e-9, a + k + 1e-9)) return Math.round(k * 12) / 12; return null; };
  const enTexto = x => { const m = Math.round(x * 12), y = Math.floor(m / 12), r = m % 12; return [y && `${y} ${y === 1 ? 'año' : 'años'}`, r && `${r} ${r === 1 ? 'mes' : 'meses'}`].filter(Boolean).join(' y ') || 'nada'; };

  T({
    id: 'jubilacion-ips', prioridad: 8, titulo: 'Calculadora de jubilación del IPS', tituloCorto: 'Jubilación del IPS', corto: 'Cuánto cobrarías según edad y aportes.',
    desc: 'Poné tu edad, tus años de aporte y el promedio de tus sueldos y mirá qué jubilación te corresponde y cuánto cobrarías por mes.',
    fuentes: [F.jubila, F.jubilaRes, F.jubilaTope], ayuda: `Con 60 años de edad y 25 de aporte se cobra 100 % del promedio. Con 55 y 30, 80 %, y 4 % más por cada año de edad. Con 65 y 15, 60 %, y 4 % más por cada año extra de aporte. No puede ser menor a 33 % del salario mínimo (${$f(MIN)}) ni mayor a 10 salarios mínimos (${$f(TOPE)}).`,
    campos: [edad(), aportes(), prom()],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí el promedio de tus sueldos.'); const r = derecho(v.e, v.a);
      if (!r) { const k = cuando(v.e, v.a), f = k != null && derecho(v.e + k + 1e-6, v.a + k + 1e-6); return salida('Te falta', k == null ? 'No llegás' : enTexto(k), f ? [['Te jubilarías con', Math.floor(v.e + k + 1e-6), 'num', 'años'], ['Tipo de jubilación', f.t, 'texto'], ['Cobrarías', $f(acotar(v.p * f.k / 100)), 'texto']] : [], f ? `Si seguís aportando, en <strong>${enTexto(k)}</strong> podés pedir la jubilación ${f.t.toLowerCase()}.` : 'Consultá con el IPS qué opciones tenés.', { f: 'texto' }); }
      const x = acotar(v.p * r.k / 100);
      return salida('Jubilación por mes', x, [['Tipo', r.t, 'texto'], ['Porcentaje del promedio', r.k, 'pct'], ['Mínimo que paga el IPS', MIN], ['Máximo', TOPE]], [`Cobrarías cerca de <strong>${$f(x)}</strong> por mes con la jubilación ${r.t.toLowerCase()}.`, x === MIN ? 'Es el mínimo: tu cuenta daba menos.' : x === TOPE ? 'Llegaste al tope de 10 salarios mínimos.' : '']);
    },
    claves: [/jubilacion|jubilar|cuanto.*jubil/], desdeTexto: conProm
  });

  T({
    id: 'edad-jubilacion', prioridad: 9, titulo: 'A qué edad me puedo jubilar en Paraguay', tituloCorto: 'A qué edad te jubilás', corto: 'Las tres formas de jubilarte por el IPS.',
    desc: 'Mirá cuántos años te faltan para cada tipo de jubilación del IPS si seguís aportando sin cortes.',
    fuentes: [F.jubila, F.ips], ayuda: 'Hay tres caminos: ordinaria (60 años y 25 de aporte), anticipada (55 y 30) y proporcional (65 y 15). La cuenta supone que aportás todos los meses desde hoy.',
    campos: [edad(45), aportes(15)],
    calcular(v) {
      const L = [['Ordinaria (60 y 25)', 60, 25], ['Anticipada (55 y 30)', 55, 30], ['Proporcional (65 y 15)', 65, 15]].map(([l, e, a]) => [l, Math.max(0, e - pos(v.e), a - pos(v.a))]), b = L.slice().sort((x, y) => x[1] - y[1])[0];
      return salida(b[1] ? 'Lo antes posible, en' : 'Ya te podés jubilar', b[1] ? enTexto(b[1]) : b[0].split(' (')[0], L.map(([l, k]) => [l, k ? `a los ${n(pos(v.e) + k, 1)} años` : 'ya cumplís', 'texto']), b[1] ? `El primer camino es la <strong>${b[0].split(' (')[0].toLowerCase()}</strong>, a los ${n(pos(v.e) + b[1], 1)} años. Fijate cuánto cobrarías en cada caso antes de elegir.` : 'Cumplís los requisitos. Pedí tu historial de aportes al IPS antes de renunciar.', { f: 'texto' });
    },
    claves: [/(edad|cuando|anos).*jubil/], desdeTexto: h => ({ e: h.anios })
  });

  T({
    id: 'jubilacion-anticipada', prioridad: 14, titulo: 'Jubilarte antes o esperar a los 60', tituloCorto: 'Jubilación anticipada', corto: 'Cuánto perdés por mes y cuándo empatás.',
    desc: 'Compará jubilarte entre los 55 y los 59 años con esperar a los 60: lo que cobrás cada mes y a qué edad se empata.',
    fuentes: [F.jubila], ayuda: 'La anticipada paga 80 % a los 55 y suma 4 % por año: 84, 88, 92 y 96 %. A los 60 se cobra 100 %. El recorte es para toda la vida. La cuenta usa valores de hoy y no suma lo que ganarías trabajando.',
    campos: [num('e', 'Edad a la que te jubilarías', 57, 'años'), prom()],
    calcular(v) {
      const e = entero(v.e); if (!(v.p > 0)) return error('Escribí el promedio.'); if (e < 55 || e > 59) return error('La anticipada es entre los 55 y los 59 años.');
      const a = acotar(v.p * (80 + 4 * (e - 55)) / 100), b = acotar(v.p), t = a * 12 * (60 - e), d = (b - a) * 12;
      return salida('Cobrás menos por mes', b - a, [['Jubilándote a los ' + e, a], ['Esperando a los 60', b], ['Cobrado antes de los 60', t], d > 0 && ['Edad en que se empata', 60 + t / d, 'num', 'años']], d > 0 ? `Perdés <strong>${$f(b - a)}</strong> por mes para siempre, pero cobrás antes. Esperar conviene si pasás los ${n(60 + t / d, 0)} años.` : 'Con ese promedio cobrás lo mismo.');
    },
    claves: [/anticipad|jubil.*(antes|55)/], desdeTexto: conProm
  });

  const MESES = h => Math.min(120, 36 + pos((h.getFullYear() - 2025) * 12 + h.getMonth()));
  T({
    id: 'promedio-jubilacion', prioridad: 13, titulo: 'Promedio de sueldos para la jubilación', tituloCorto: 'Promedio para la jubilación', corto: 'Cuántos meses se cuentan según la fecha.',
    desc: 'Mirá cuántos sueldos promedia el IPS según el mes en que te jubilás y estimá tu promedio con dos etapas de sueldo.',
    fuentes: [F.jubila, F.jubilaRes], ayuda: 'La Ley 7446/2024 agranda el promedio: eran 36 meses en enero de 2025 y se suma uno por mes, hasta 120 en 2032. Los últimos 36 sueldos se toman como están y los anteriores se actualizan por la inflación.',
    campos: [dt('f', 'Mes en que te jubilás', '2027-06-01'), din('u', 'Sueldo promedio de los últimos 3 años', 5500000), din('a', 'Sueldo promedio de los años anteriores', 4000000), pct('i', 'Suba de precios que se aplica a los anteriores', 12)],
    calcular(v) {
      const f = parse(v.f); if (!f || !(v.u > 0)) return error('Completá la fecha y los sueldos.');
      const m = MESES(f), x = pos(v.a) * (1 + pos(v.i) / 100), p = (v.u * 36 + x * (m - 36)) / m;
      return salida('Promedio estimado', p, [['Meses que se promedian', m, 'num'], ['Sueldos anteriores, actualizados', x], ['Con la regla vieja (36 meses)', v.u], ['Diferencia', p - v.u]], `Se promedian <strong>${m} meses</strong> y tu promedio sería de ${$f(p)}.`);
    },
    claves: [/promedio.*(jubil|ips|36)|36 meses|120 meses/]
  });

  T({
    id: 'aporte-ips', prioridad: 10, titulo: 'Aportes al IPS: cuánto pagás vos y cuánto la empresa', tituloCorto: 'Aportes al IPS', corto: '9 % tuyo y 16,5 % del empleador.',
    desc: 'Calculá el aporte mensual al IPS, el que sale de tu sueldo y el que pone tu empleador, y cuánto se junta en el año.',
    fuentes: [F.ips], ayuda: 'El aporte total es 25,5 % del sueldo. Se calcula sobre todo lo que cobrás por tu trabajo, incluidas horas extra y comisiones. No se aporta sobre el aguinaldo ni la bonificación familiar. La base no puede ser menor al salario mínimo en jornada completa.',
    campos: [din('p', 'Sueldo bruto', D.sm), num('q', 'Empleados con ese sueldo', 1, 'personas')],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí el sueldo.'); const q = Math.max(1, entero(v.q)), a = v.p * 0.09 * q, b = v.p * 0.165 * q;
      return salida('Aporte total por mes', a + b, [['Trabajador (9 %)', a], ['Empleador (16,5 %)', b], ['En el año', (a + b) * 12]], `Se pagan <strong>${$f(a + b)}</strong> por mes. Revisá en la página del IPS que tu empleador esté al día.`, { barra: [['Trabajador', a, COR.a], ['Empleador', b, COR.b]] });
    },
    claves: [/aporte.*ips|\bips\b/], desdeTexto: conProm
  });

  T({
    id: 'aporte-voluntario', prioridad: 11, titulo: 'Aporte voluntario al IPS para independientes', tituloCorto: 'Aporte voluntario', corto: 'Para independientes y amas de casa.',
    desc: 'Calculá cuánto pagarías por mes para jubilarte por el IPS si trabajás por tu cuenta o sos ama de casa.',
    fuentes: [F_VOL], ayuda: `Es 13 % de la base que declarás, que no puede ser menor al salario mínimo (${$f(D.sm)}). Sirve solo para la jubilación: no incluye atención médica.`,
    campos: [din('b', 'Base que querés declarar', D.sm), edad(40), aportes(5)],
    calcular(v) {
      const b = Math.max(D.sm, pos(v.b)), x = b * D.voluntario / 100, k = cuando(pos(v.e), pos(v.a)), f = k != null && derecho(v.e + k + 1e-6, v.a + k + 1e-6);
      return salida('Aporte por mes', x, [['Base', b], ['Por año', x * 12], f && ['Te jubilarías a los', Math.floor(v.e + k + 1e-6), 'num', 'años'], f && ['Pagarías hasta entonces', x * 12 * k], f && ['Jubilación estimada', acotar(b * f.k / 100)]], [`Pagarías <strong>${$f(x)}</strong> por mes.`, f ? `Con ese aporte llegás a la jubilación ${f.t.toLowerCase()} en ${enTexto(k)}.` : '', pos(v.b) < D.sm ? 'Subimos la base al salario mínimo, que es lo menos que se puede declarar.' : '']);
    },
    claves: [/(independiente|voluntari|ama de casa).*(ips|aport|jubil)|aporte voluntario/], desdeTexto: h => ({ b: primero(h) })
  });

  T({
    id: 'seguir-aportando', prioridad: 20, titulo: 'Seguir aportando al IPS si te quedás sin trabajo', tituloCorto: 'Continuar el aporte', corto: '12,5 % del promedio de tus sueldos.',
    desc: 'Si dejaste de trabajar y te faltan años para jubilarte, calculá cuánto cuesta seguir aportando por tu cuenta.',
    fuentes: [F.ips], ayuda: 'La continuidad en el seguro cuesta 12,5 % del promedio de tus últimos 36 sueldos, con el salario mínimo como piso. Cuenta para la jubilación.',
    campos: [din('p', 'Promedio de tus últimos 36 sueldos', 4000000), num('m', 'Meses que te faltan', 24, 'meses')],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el promedio.'); const b = Math.max(D.sm, v.p), x = b * 0.125; return salida('Aporte por mes', x, [['Base', b], [`Total por ${n(pos(v.m))} meses`, x * pos(v.m)], ['Jubilación mínima que asegurás', MIN]], `Pagarías <strong>${$f(x)}</strong> por mes para no cortar tus aportes.`); },
    claves: [/(seguir|continuar|completar).*aport|continuidad/], desdeTexto: conProm
  });

  T({
    id: 'pension-adultos-mayores', prioridad: 12, titulo: 'Pensión para adultos mayores', corto: 'Quién la cobra y cuánto es.',
    desc: 'Respondé unas preguntas y mirá si podés recibir la pensión del Estado para adultos mayores y cuánto se cobra por mes.',
    fuentes: [F_ADU], ayuda: `Equivale a 25 % del salario mínimo: ${$f(D.adultos)} por mes, y se ajusta una vez por año. Es para personas desde 65 años, pero se incorpora por edad: a mediados de 2026 entraban quienes tenían 68 cumplidos. No la cobra quien tiene sueldo, jubilación o un negocio activo. Los extranjeros necesitan 30 años de residencia.`,
    campos: [edad(68), siNo('j', '¿Cobrás sueldo, jubilación o pensión?'), siNo('r', '¿Tenés un RUC activo?'), num('g', 'Cabezas de ganado', 0, 'animales'), op('n', 'Nacionalidad', 'p', [['p', 'Paraguaya'], ['e', 'Extranjera, con 30 años o más de residencia'], ['x', 'Extranjera, con menos']])],
    calcular(v) {
      const no = [v.e < 65 && 'tenés menos de 65 años', v.j === 'si' && 'ya cobrás un ingreso fijo', v.r === 'si' && 'tenés un RUC activo', v.g > 30 && 'tenés más de 30 cabezas de ganado', v.n === 'x' && 'te faltan años de residencia'].filter(Boolean);
      if (no.length) return salida('Pensión', 'No corresponde', [['Monto de la pensión', $f(D.adultos), 'texto']], `Por ahora no corresponde porque ${no.join(', y ')}.`, { f: 'texto' });
      return salida('Pensión por mes', D.adultos, [['En el año', D.adultos * 12]], v.e < 68 ? 'Cumplís los requisitos, pero la incorporación es por edad: puede que todavía no hayan llegado a la tuya. Anotate igual en tu municipio o en el Ministerio de Desarrollo Social.' : `Cumplís los requisitos: son <strong>${$f(D.adultos)}</strong> por mes. Consultá en el Ministerio de Desarrollo Social si ya estás en la lista.`);
    },
    claves: [/adulto mayor|adultos mayores|tercera edad|pension.*(65|estado)/], desdeTexto: h => ({ e: h.anios })
  });

  T({
    id: 'pension-sobrevivientes', prioridad: 17, titulo: 'Pensión por viudez y orfandad del IPS', tituloCorto: 'Pensión por fallecimiento', corto: '60 % repartido entre cónyuge e hijos.',
    desc: 'Calculá cuánto cobrarían el cónyuge y los hijos de una persona jubilada o asegurada en el IPS que falleció.',
    fuentes: [F.ips], ayuda: 'La familia cobra 60 % de la jubilación que tenía o le correspondía. La mitad es para el cónyuge y la otra para los hijos, en partes iguales. Si el cónyuge tiene menos de 40 años recibe tres años de pensión juntos en lugar de una pensión mensual.',
    campos: [din('p', 'Jubilación que cobraba o le correspondía', 4000000), op('c', 'Cónyuge o concubino', 's', [['s', 'De 40 años o más'], ['j', 'De menos de 40'], ['n', 'No hay']]), num('h', 'Hijos menores', 2, 'hijos')],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí la jubilación.'); const h = entero(v.h), t = v.p * 0.6; if (v.c === 'n' && !h) return error('Sin cónyuge ni hijos menores, consultá en el IPS si corresponde a los padres.');
      const c = v.c === 'n' ? 0 : h ? t / 2 : t, hs = h ? (v.c === 'n' ? t : t / 2) : 0;
      return salida('Pensión total por mes', (v.c === 'j' ? 0 : c) + hs, [v.c === 's' && ['Cónyuge', c], v.c === 'j' && ['Cónyuge, pago único (3 años)', c * 36], h && ['Hijos, en total', hs], h && ['Por cada hijo', hs / h]], v.c === 'j' ? `El cónyuge recibe un pago único cercano a <strong>${$f(c * 36)}</strong>${h ? ` y los hijos, ${$f(hs)} por mes` : ''}.` : `La familia cobraría cerca de <strong>${$f(c + hs)}</strong> por mes.`);
    },
    claves: [/viud|orfand|sobrevivi|pension.*falleci/], desdeTexto: conProm
  });

  T({
    id: 'jubilacion-invalidez', prioridad: 18, titulo: 'Jubilación por invalidez del IPS', tituloCorto: 'Jubilación por invalidez', corto: 'Desde el 50 % del promedio.',
    desc: 'Estimá cuánto paga el IPS si una enfermedad que no viene del trabajo te impide seguir trabajando.',
    fuentes: [F.ips, F.jubilaTope], ayuda: 'Por enfermedad común se cobra 50 % del promedio con los tres primeros años de aporte, y 1,5 % más por cada año siguiente. La invalidez la define una junta médica del IPS. Por accidente de trabajo la cuenta es otra y depende del grado de incapacidad.',
    campos: [prom(4000000), aportes(12)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí el promedio.'); if (v.a < 3) return error('Con menos de tres años de aporte, consultá en el IPS: la cuenta general empieza en tres.');
      const k = Math.min(100, 50 + 1.5 * (Math.floor(v.a) - 3)), x = acotar(v.p * k / 100);
      return salida('Jubilación por mes', x, [['Porcentaje del promedio', k, 'pct'], ['Mínimo que paga el IPS', MIN]], `Cobrarías cerca de <strong>${$f(x)}</strong> por mes mientras dure la invalidez.`);
    },
    claves: [/invalidez|incapacidad/], desdeTexto: conProm
  });

  T({
    id: 'gastos-de-sepelio', prioridad: 26, titulo: 'Subsidio por fallecimiento y sepelio del IPS', tituloCorto: 'Subsidio por sepelio', corto: '75 jornales para los gastos.',
    desc: 'Mirá cuánto paga el IPS por gastos de sepelio y qué subsidio reciben los familiares si el asegurado no llegaba a la pensión.',
    fuentes: [F.ips], ayuda: `El subsidio por sepelio es de 75 jornales mínimos. Si la persona no reunía los aportes para dejar una pensión, la familia recibe un salario mínimo por cada año aportado.`,
    campos: [aportes(8), din('g', 'Lo que costó el sepelio', 9000000)],
    calcular(v) { const s = D.jornal * 75, x = v.a < 15 ? Math.floor(pos(v.a)) * D.sm : 0; return salida('Subsidio por sepelio', s, [['Diferencia con el gasto', s - pos(v.g)], x ? ['Subsidio por años aportados', x] : null, ['Total', s + x]], [`El IPS paga <strong>${$f(s)}</strong> por el sepelio.`, x ? `Además, la familia recibiría ${$f(x)} por los años aportados.` : 'Con 15 años de aporte o más corresponde una pensión a la familia.']); },
    claves: [/sepelio|funeral|entierro/]
  });

  T({
    id: 'ahorro-retiro', prioridad: 19, titulo: 'Cuánto ahorrar para completar tu jubilación', tituloCorto: 'Ahorro para el retiro', corto: 'Además de lo que pague el IPS.',
    desc: 'Calculá cuánto tenés que guardar por mes para sumar un ingreso propio a la jubilación, en plata de hoy.',
    fuentes: [F.cda, F.ipc], ayuda: 'Trabaja con el rendimiento por encima de la inflación. Un CDA a más de un año rendía 9,16 % en octubre de 2026 y la inflación era de 2,2 %. Para un plazo largo conviene suponer menos: viene cargado 4 %.',
    campos: [din('q', 'Ingreso extra que querés por mes', 2000000), num('y', 'Años que faltan para retirarte', 20, 'años'), num('k', 'Años que lo vas a usar', 20, 'años'), din('h', 'Lo que ya tenés ahorrado', 0), pct('r', 'Rendimiento por año, sin inflación', 4)],
    calcular(v) {
      const N = entero(v.y) * 12, K = entero(v.k) * 12; if (!(v.q > 0 && N && K)) return error('Completá los datos.');
      const i = mensual(pos(v.r)), cap = i ? v.q * (1 - Math.pow(1 + i, -K)) / i : v.q * K, ya = pos(v.h) * Math.pow(1 + i, N), f = pos(cap - ya), x = i ? f * i / (Math.pow(1 + i, N) - 1) : f / N;
      return salida('Ahorro por mes', x, [['Capital que necesitás', cap], ['Lo que ya tenés, al retirarte', ya], ['Total que ponés vos', x * N]], x ? `Guardando <strong>${$f(x)}</strong> por mes llegás a ${$f(cap)} en plata de hoy.` : 'Con lo que ya tenés alcanza.');
    },
    claves: [/ahorr.*(retiro|jubil|vejez)/], desdeTexto: h => ({ q: primero(h) })
  });
})();
