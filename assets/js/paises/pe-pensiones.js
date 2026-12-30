/* Perú: AFP, ONP y pensiones */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, pension, entero, pos, parse, mensual, error, salida, R, din, pct, dt, num, op, siNo, sis, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const AFPS = D.afp.lista;
  const F_PMIN = { t: 'El Peruano: pensión mínima para afiliados de las AFP', url: 'https://elperuano.pe/noticia/304627-afiliados-de-las-afp-ya-podran-solicitar-la-pension-minima-de-s-600' };
  const F_JAO = { t: 'Jubilación anticipada en la AFP: requisitos', url: 'https://tramitesperu.com/afp-onp/jubilacion-anticipada-afp/' };
  /* Valor futuro de un aporte mensual */
  const vf = (saldo, aporte, i, k) => saldo * Math.pow(1 + i, k) + (i ? aporte * (Math.pow(1 + i, k) - 1) / i : aporte * k);
  const sal = (v = 3000) => din('sal', 'Sueldo mensual bruto', v);

  J({
    id: 'comparar-afp', prioridad: 9, titulo: 'Comparador de comisiones de AFP', corto: 'Habitat, Integra, Prima y Profuturo.',
    desc: 'Compara cuánto te cobra cada AFP según tu sueldo y tu tipo de comisión, y cuánto cambiaría al año.',
    fuentes: [F.afp], ayuda: 'La comisión por flujo se descuenta de tu sueldo cada mes. La comisión sobre saldo se descuenta cada año de tu fondo. El seguro es igual en todas. La comisión no es lo único que importa: revisa también la rentabilidad de tu fondo en la web de la SBS, porque pesa más en tu pensión.',
    campos: [sal(), op('t', 'Tu tipo de comisión', 'f', [['f', 'Por flujo, sobre el sueldo'], ['s', 'Mixta, sobre el saldo']]), din('s', 'Saldo de tu fondo', 30000, 'Solo cuenta con comisión mixta.')],
    calcular(v) {
      if (!(v.sal > 0)) return error('Escribe tu sueldo.'); const filas = AFPS.map(a => ({ id: a[0], l: a[1], v: v.t === 'f' ? v.sal * a[2] / 100 * 12 : pos(v.s) * a[3] / 100 })).sort((a, b) => a.v - b.v), m = filas[0], p = filas[3];
      return salida(`La que menos cobra: ${m.l}`, m.v, [...filas.map(f => [f.l, f.v]), ['Diferencia al año', p.v - m.v]], `Con tus datos, <strong>${m.l}</strong> te cobra ${$f(m.v)} al año. Con ${p.l} pagarías ${$f(p.v - m.v)} más.`, { ranking: { titulo: 'Comisión del año, de menor a mayor', filas, actual: m.id } });
    },
    claves: [/(comparar|mejor|que|cual).*afp|comision.*afp/], desdeTexto: h => ({ sal: primero(h) })
  });

  J({
    id: 'comision-flujo-o-mixta', prioridad: 9, titulo: '¿Comisión por flujo o mixta?', corto: 'Puedes elegir hasta el 14 de mayo de 2027.',
    desc: 'Compara la comisión por flujo con la comisión mixta de tu AFP según tu sueldo, tu saldo y los años que te faltan.',
    fuentes: [F.reforma, F.afp], ayuda: 'Del 14 de diciembre de 2026 al 14 de mayo de 2027 los afiliados con comisión por flujo pueden pasar a la mixta, y el cambio se aplica desde junio. Con flujo pagas sobre tu sueldo; con la mixta pagas un porcentaje anual de todo lo que tienes en el fondo. Con saldo chico suele convenir la mixta, y con saldo grande y pocos ingresos, el flujo. Suponemos sueldo fijo, 12 aportes al año y la rentabilidad que escribas.',
    campos: [sal(), din('s', 'Saldo actual de tu fondo', 20000), num('a', 'Años hasta jubilarte', 20, 'años'), op('afp', 'AFP', 'integra', AFPS.map(a => [a[0], a[1]])), pct('r', 'Rentabilidad anual supuesta', 4, 'Descontada la inflación.')],
    calcular(v) {
      const a = AFPS.find(x => x[0] === v.afp), k = Math.min(50, entero(v.a)) * 12; if (!(v.sal > 0) || !k) return error('Completa sueldo y años.');
      const ap = v.sal / 10, i = mensual(pos(v.r)), cf = v.sal * a[2] / 100, FA = vf(pos(v.s), ap, i, k), j = (1 + i) * (1 - a[3] / 100 / 12) - 1, FB = vf(pos(v.s), ap, j, k), costoA = vf(0, cf, i, k), costoB = FA - FB, m = costoB < costoA;
      return salida(m ? 'Conviene la mixta por' : 'Conviene el flujo por', Math.abs(costoA - costoB), [['Costo del flujo al final', costoA], ['Costo de la mixta al final', costoB], ['Fondo con flujo', FA], ['Fondo con mixta', FB], ['Más sueldo en mano con la mixta', cf]], [`En ${n(k / 12)} años, <strong>${m ? 'la comisión mixta' : 'la comisión por flujo'}</strong> te cuesta menos.`, 'Con la mixta tu fondo queda más chico pero cobras más cada mes: la cuenta supone que ahorras esa diferencia.']);
    },
    claves: [/comision (mixta|por flujo|sobre saldo)|flujo o (mixta|saldo)/], desdeTexto: h => ({ sal: primero(h) })
  });

  const EDAD_ONP = [['a', '29 años o menos', 30], ['b', '30 a 39 años', 35], ['c', '40 a 49 años', 40], ['d', '50 a 54 años', 45]];
  function onp(prom, anios, grupo, adelanto) {
    if (anios < 10) return null; if (anios < 15) return { p: 300, base: 300, fija: true }; if (anios < 20) return { p: 400, base: 400, fija: true };
    const t = Math.min(100, EDAD_ONP.find(x => x[0] === grupo)[2] + (anios - 20) * 2), base = prom * t / 100, aj = base * (1 - (adelanto || 0) * 0.04); return { p: Math.min(D.onpMax, Math.max(D.onpMin, aj)), base, tasa: t };
  }
  const edadOnp = () => op('g', '¿Qué edad tenías el 2 de enero de 2002?', 'a', EDAD_ONP.map(e => [e[0], e[1]]), 'De eso depende el porcentaje.');

  J({
    id: 'pension-onp', prioridad: 9, titulo: 'Calculadora de pensión ONP', corto: `Entre ${$f(D.onpMin)} y ${$f(D.onpMax)} con 20 años de aportes.`,
    desc: 'Calcula tu pensión de la ONP con tu sueldo promedio y tus años de aportes, también si te jubilas antes de los 65.',
    fuentes: [F.onp], ayuda: `Con 20 años o más de aportes, la pensión es un porcentaje de tu sueldo promedio: de 30% a 45% por los primeros 20 años, según tu edad en 2002, y 2 puntos más por cada año extra. No baja de ${$f(D.onpMin)} ni pasa de ${$f(D.onpMax)}. Con 10 a 14 años hay una pensión de S/ 300 y con 15 a 19, de S/ 400. Desde los 55, con 25 años de aportes, puedes adelantarla con 4% menos por cada año. Se cobran 14 pensiones al año.`,
    campos: [din('p', 'Sueldo promedio de los últimos 5 años', 2500), num('a', 'Años de aportes', 25, 'años'), edadOnp(), num('e', 'Edad al jubilarte', 65, 'años')],
    calcular(v) {
      const a = entero(v.a), ad = Math.max(0, 65 - entero(v.e)); if (!(v.p > 0)) return error('Escribe tu sueldo promedio.'); if (a < 10) return error('Con menos de 10 años de aportes la ONP no da pensión.');
      if (ad > 10) return error('La jubilación más temprana en la ONP es a los 55 años.'); if (ad && a < 25) return error('Para jubilarte antes de los 65 necesitas 25 años de aportes.'); const r = onp(v.p, a, v.g, ad), s = r.p * D.pensionSalud / 100;
      return salida('Pensión mensual', r.p, [r.tasa && ['Porcentaje de tu sueldo', r.tasa, 'pct'], r.tasa && ['Resultado de la fórmula', r.base], ad && ['Descuento por adelantar', ad * 4, 'pct'], ['EsSalud (4%)', -s], ['Recibes', r.p - s], ['En el año, 14 pagos', r.p * 14 - s * 12]], [`Tu pensión sería de <strong>${$f(r.p)}</strong>.`, !r.fija && r.p === D.onpMax ? 'Llegaste al tope: aportar más años ya no la sube.' : '', !r.fija && r.p === D.onpMin ? 'La fórmula da menos que el mínimo, así que se paga el mínimo.' : '']);
    },
    claves: [/\bonp\b|\bsnp\b/], desdeTexto: h => ({ p: primero(h), a: h.anios || undefined })
  });

  J({
    id: 'proyeccion-afp', prioridad: 9, titulo: 'Cuánto tendrás en tu AFP al jubilarte', corto: 'Tu fondo y una pensión estimada.',
    desc: 'Proyecta el fondo de tu AFP hasta la jubilación y estima la pensión mensual que podrías recibir.',
    fuentes: [F.afp, F.reforma], ayuda: 'Suma tu saldo, tus aportes de 10% y la rentabilidad que escribas, en soles de hoy. La pensión estimada reparte el fondo entre los años que esperas vivir jubilado, con una rentabilidad de 3%. No es una cotización: la pensión real depende de tu edad, tus beneficiarios y la modalidad que elijas. Suponemos comisión por flujo, que no sale del fondo.',
    campos: [sal(), din('s', 'Saldo actual', 20000), num('e', 'Tu edad', 40, 'años'), num('j', 'Edad para jubilarte', 65, 'años'), pct('r', 'Rentabilidad anual', 4, 'Por encima de la inflación.'), num('d', 'Meses al año que aportas', 12, 'meses'), num('v', 'Años que esperas cobrarla', 20, 'años')],
    calcular(v) {
      const k = (entero(v.j) - entero(v.e)) * 12; if (!(v.sal > 0) || k <= 0) return error('La edad de jubilación tiene que ser mayor a la tuya.'); const i = mensual(pos(v.r)), ap = v.sal / 10 * Math.min(12, pos(v.d)) / 12, f = vf(pos(v.s), ap, i, k), p = U.pago(f, mensual(3), Math.max(1, entero(v.v)) * 12), pu = pos(v.s) + ap * k;
      return salida('Pensión estimada al mes', p, [['Fondo al jubilarte', f], ['Lo que pusiste tú', pu], ['Lo que ganó el fondo', f - pu], ['Sobre tu sueldo de hoy', p / v.sal * 100, 'pct']], [`Llegarías a los ${entero(v.j)} con <strong>${$f(f)}</strong>, para una pensión de cerca de ${$f(p)} al mes.`, 'Es una estimación en soles de hoy, no una promesa de tu AFP.'], { barra: [['Tus aportes', pu, COR.a], ['Rentabilidad', Math.max(0, f - pu), COR.c]] });
    },
    claves: [/(proyec|cuanto.*(tendre|voy a tener)).*(afp|fondo|pension)|pension.*afp|\bafp\b/], desdeTexto: h => ({ sal: primero(h), e: h.anios || undefined })
  });

  J({
    id: 'pension-minima-afp', prioridad: 9, titulo: 'Pensión mínima en la AFP', corto: 'S/ 300, S/ 400 o S/ 600 según tus aportes.',
    desc: 'Revisa si llegas a la pensión mínima de las AFP y cuántas unidades de aporte te faltan.',
    fuentes: [F_PMIN, F.reforma], ayuda: 'La reforma garantiza una pensión mínima a los 65 años: S/ 600 con 240 unidades de aporte, S/ 400 con 180 a 239 y S/ 300 con 120 a 179. Una unidad equivale a un mes con el aporte completo sobre la remuneración mínima. Quien retiró dinero de su AFP después de que se publicó la Ley 32123 pierde esta garantía. Las normas del trámite salieron el 13 de setiembre de 2026 y dieron 100 días hábiles a las AFP y la ONP para prepararse: pregunta en tu AFP desde cuándo recibe solicitudes.',
    campos: [num('u', 'Meses con aporte completo', 200, 'meses'), num('e', 'Tu edad', 55, 'años'), num('c', 'Meses al año que aportas', 12, 'meses'), siNo('r', '¿Retiraste de tu AFP después de setiembre de 2024?')],
    calcular(v) {
      const u = entero(v.u), f = u + Math.max(0, 65 - entero(v.e)) * Math.min(12, pos(v.c)), m = x => x >= 240 ? 600 : x >= 180 ? 400 : x >= 120 ? 300 : 0, falta = Math.max(0, 240 - u);
      return salida('Pensión mínima a los 65', v.r === 'si' ? 0 : m(f), [['Aportes hasta hoy', u, 'num', 'meses'], ['Aportes a los 65', f, 'num', 'meses'], ['Te faltan para S/ 600', falta, 'num', 'meses']], v.r === 'si' ? 'Con un retiro posterior a la ley no accedes a la pensión mínima. Igual cobras la pensión que dé tu fondo.' : m(f) ? `Si sigues aportando así, la garantía sería de <strong>${$f(m(f))}</strong> al mes. Si tu fondo da más, cobras más.` : `Llegarías a ${n(f)} aportes: te faltan ${n(120 - f)} para la garantía más baja.`);
    },
    claves: [/pension minima/], desdeTexto: h => ({ u: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  J({
    id: 'afp-u-onp', prioridad: 10, titulo: '¿AFP u ONP?', corto: 'Descuento de hoy y pensión de mañana.',
    desc: 'Compara cuánto te descuentan y qué pensión podrías recibir en la AFP y en la ONP con tu sueldo y tus años de aporte.',
    fuentes: [F.onp, F.afp], ayuda: `La ONP cobra ${D.onp}% y paga una pensión con tope de ${$f(D.onpMax)}, que exige 20 años de aportes. En la AFP el dinero es tuyo y se hereda, pero la pensión depende de cuánto juntes. Estimamos la pensión de la AFP con 20 años de cobro y 3% de rentabilidad en ese tiempo. Pasar de la AFP a la ONP tiene requisitos.`,
    campos: [sal(), num('a', 'Años que aportarás', 30, 'años'), pct('r', 'Rentabilidad anual de la AFP', 4, 'Por encima de la inflación.'), op('afp', 'AFP', 'integra', AFPS.map(a => [a[0], a[1]]))],
    calcular(v) {
      const a = entero(v.a); if (!(v.sal > 0) || !a) return error('Completa sueldo y años.'); const p = U.pago(vf(0, v.sal / 10, mensual(pos(v.r)), a * 12), mensual(3), 240), o = onp(v.sal, a, 'a'), op_ = o ? o.p : 0, x = pension(v.sal, v.afp).total, y = v.sal * D.onp / 100;
      return salida(p > op_ ? 'Más pensión con la AFP' : 'Más pensión con la ONP', Math.abs(p - op_), [['Pensión en la AFP, estimada', p], ['Pensión en la ONP', op_], ['Descuento mensual AFP', x], ['Descuento mensual ONP', y]], [`Con ${a} años de aporte, la <strong>${p > op_ ? 'AFP' : 'ONP'}</strong> daría ${$f(Math.abs(p - op_))} más al mes.`, 'La ONP asegura un monto. El de la AFP sube o baja con los mercados.']);
    },
    claves: [/afp (u|o) onp|onp o afp/], desdeTexto: h => ({ sal: primero(h), a: h.anios || undefined })
  });

  J({
    id: 'retiro-95-5', prioridad: 10, titulo: 'Retiro del 95.5% de la AFP', corto: 'Cuánto recibes y cuánto va a EsSalud.',
    desc: 'Calcula cuánto recibes si retiras el 95.5% de tu fondo de AFP al jubilarte y qué pasa si solo retiras una parte.',
    fuentes: [F.reforma, F.afp], ayuda: 'Al jubilarte puedes retirar hasta 95.5% de tu fondo. El 4.5% restante va a EsSalud para que conserves la atención médica. Quien retira todo no recibe pensión mensual. La Ley 32123 cambió las reglas para los afiliados más jóvenes: confirma con tu AFP si te corresponde. La pensión estimada usa 3% de rentabilidad.',
    campos: [din('s', 'Saldo de tu fondo', 80000), pct('p', 'Parte que quieres retirar', 95.5), num('a', 'Años para repartir el dinero', 20, 'años')],
    calcular(v) {
      const p = Math.min(95.5, pos(v.p)); if (!(v.s > 0) || !p) return error('Completa saldo y porcentaje.'); const x = v.s * p / 100, es = x / 0.955 * 0.045, q = Math.max(0, v.s - x - es), k = Math.max(1, entero(v.a)) * 12;
      return salida('Recibes', x, [['Va a EsSalud', es], ['Queda para pensión', q], ['Si lo repartes por mes', U.pago(x, mensual(3), k)]], [`Retiras <strong>${$f(x)}</strong> y ${$f(es)} van a EsSalud.`, `Para que dure ${k / 12} años, no gastes más de ${$f(U.pago(x, mensual(3), k))} al mes.`]);
    },
    claves: [/95\.?5|retir.*afp|afp.*retir/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'jubilacion-anticipada-afp', prioridad: 11, titulo: 'Jubilación anticipada en la AFP', corto: 'Revisa si puedes jubilarte a los 55.',
    desc: 'Revisa si cumples los requisitos de la jubilación anticipada ordinaria o por desempleo en la AFP.',
    fuentes: [F_JAO], ayuda: 'Ordinaria: 55 años, 72 aportes en los últimos 10 años y un fondo que dé una pensión de al menos 40% de tu sueldo promedio de los últimos 120 meses. Por desempleo (REJA): 55 años y 12 meses seguidos sin trabajo, con honorarios de hasta 7 UIT en ese año. La pensión se estima con 25 años de cobro y 3% de rentabilidad.',
    campos: [num('e', 'Tu edad', 56, 'años'), din('s', 'Saldo de tu fondo', 250000), din('p', 'Sueldo promedio de los últimos 120 meses', 2800), num('ap', 'Aportes en los últimos 10 años', 90, 'meses'), num('d', 'Meses seguidos sin trabajo', 0, 'meses')],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe tu sueldo promedio.'); const p = U.pago(pos(v.s), mensual(3), 300) || 0, m = v.p * 0.4, ed = v.e >= 55, a = ed && v.ap >= 72 && p >= m, b = ed && v.d >= 12;
      return salida('Pensión estimada', p, [['Pensión que exige la ley', m], ['Edad mínima, 55 años', ed ? 'Cumples' : 'Todavía no', 'texto'], ['72 aportes en 10 años', v.ap >= 72 ? 'Cumples' : `Te faltan ${72 - entero(v.ap)}`, 'texto'], ['Régimen ordinario', a ? 'Podrías entrar' : 'No llegas', 'texto'], ['Por desempleo', b ? 'Podrías entrar' : 'No llegas', 'texto']], a || b ? 'Con estos datos <strong>podrías jubilarte antes</strong>. Pide a tu AFP el cálculo oficial.' : `Todavía no llegas.${p < m ? ` Al fondo le faltan cerca de ${$f((m / p - 1) * v.s || 0)} para el régimen ordinario.` : ''}`);
    },
    claves: [/jubila.*(anticipad|antes)|\breja\b/], desdeTexto: h => ({ s: primero(h), e: h.anios || undefined })
  });

  J({
    id: 'cuando-me-jubilo', prioridad: 9, titulo: '¿Cuándo me jubilo en Perú?', corto: 'Tu fecha y los aportes que tendrás.',
    desc: 'Calcula la fecha en que cumples la edad de jubilación en Perú y cuántos años de aportes vas a tener.',
    fuentes: [F.onp, F_PMIN], ayuda: 'La edad legal es de 65 años en la ONP y en la AFP, para hombres y mujeres. En la ONP hacen falta 20 años de aportes para la pensión completa y 10 para la más baja. Desde los 55 hay jubilación adelantada con más requisitos.',
    campos: [dt('n', 'Fecha de nacimiento', '1975-05-20'), num('a', 'Años de aportes hasta hoy', 15, 'años'), num('m', 'Meses al año que aportas', 12, 'meses'), op('s', 'Sistema', 'afp', [['afp', 'AFP'], ['onp', 'ONP']])],
    calcular(v) {
      const d = parse(v.n); if (!d) return error('Escribe tu fecha de nacimiento.'); const hoy = new Date(), j = new Date(d.getFullYear() + 65, d.getMonth(), d.getDate()), f = Math.max(0, (j - hoy) / 864e5 / 365.25), t = pos(v.a) + f * Math.min(12, pos(v.m)) / 12;
      return salida('Cumples 65 el', U.fecha(j), [['Te faltan', f, 'num', 'años'], ['Aportes a esa fecha', t, 'num', 'años'], ['Adelantada, desde los 55', U.fecha(new Date(d.getFullYear() + 55, d.getMonth(), d.getDate())), 'texto']], [f ? `Llegas a la edad de jubilación el <strong>${U.fecha(j)}</strong>, con ${n(t, 1)} años de aportes.` : 'Ya tienes la edad para jubilarte.', v.s === 'onp' ? (t >= 20 ? 'Superas los 20 años que pide la ONP.' : `Para la pensión completa de la ONP te faltarían ${n(20 - t, 1)} años.`) : t >= 20 ? 'Con 240 aportes accedes a la pensión mínima de S/ 600.' : `Te faltarían ${n(20 - t, 1)} años para la pensión mínima de S/ 600.`], { f: 'texto' });
    },
    claves: [/cuando me jubilo|edad.*jubil|jubilarme|jubilacion/], desdeTexto: h => ({ a: h.anios || undefined })
  });

  J({
    id: 'pension-65', prioridad: 9, titulo: 'Pensión 65', corto: `${$f(D.pension65)} cada dos meses en 2027.`,
    desc: 'Revisa si cumples los requisitos de Pensión 65 y cuánto recibirías en 2027.',
    fuentes: [{ t: 'El Peruano: Pensión 65 en la Ley de Presupuesto 2027', url: 'https://elperuano.pe/noticia/310202-pension-65-ley-de-presupuesto-autoriza-el-pago-permanente-de-s700-bimestrales-durante-el-2027' }], ayuda: `En 2027 el programa paga ${$f(D.pension65)} cada dos meses. Los requisitos son tener 65 años o más, DNI vigente, estar clasificado como pobre extremo en el padrón de hogares (SISFOH) y no recibir otra pensión pública o privada, ni de EsSalud. La inscripción es gratis en tu municipalidad.`,
    campos: [num('e', 'Edad', 67, 'años'), siNo('x', '¿SISFOH en pobreza extrema?', 'si'), siNo('p', '¿Recibes otra pensión?'), num('h', 'Personas del hogar que cumplen', 1)],
    calcular(v) {
      const ok = v.e >= 65 && v.x === 'si' && v.p === 'no', h = Math.max(1, entero(v.h)); return salida('Cada dos meses', ok ? D.pension65 * h : 0, [['Equivale por mes', ok ? D.pension65 * h / 2 : 0], ['En el año', ok ? D.pension65 * h * 6 : 0]], ok ? `Cumples los requisitos: serían <strong>${$f(D.pension65 * h)}</strong> cada dos meses.` : [v.e < 65 ? 'El programa pide 65 años cumplidos.' : '', v.x !== 'si' ? 'Hace falta la clasificación de pobreza extrema: puedes pedir que la actualicen en tu municipalidad.' : '', v.p === 'si' ? 'No se puede recibir junto con otra pensión.' : '']);
    },
    claves: [/pension 65/], desdeTexto: () => ({})
  });

  J({
    id: 'aporte-por-consumo', prioridad: 9, titulo: 'Aporte por consumo a tu pensión', corto: 'El 1% de tus compras con boleta.',
    desc: 'Calcula cuánto sumarían tus compras con boleta electrónica a tu pensión con el aporte de 1% que rige desde 2027.',
    fuentes: [F.reforma], ayuda: `Desde el 1 de enero de 2027, el 1% de lo que compres con boleta electrónica a tu nombre (pidiéndola con tu DNI) irá a tu cuenta de pensión. Cuentan compras de hasta 8 UIT al año, así que el tope son ${$f(D.uit * 0.08)}. El dinero lo pone el Estado, no sale de tu bolsillo. ${U.notaUIT}`,
    campos: [din('g', 'Compras al mes con boleta y DNI', 1200), num('a', 'Años hasta jubilarte', 20, 'años'), pct('r', 'Rentabilidad anual', 4, 'Por encima de la inflación.')],
    calcular(v) { if (!(v.g > 0)) return error('Escribe cuánto compras al mes.'); const x = Math.min(v.g * 12, 8 * D.uit) / 100, k = Math.min(60, entero(v.a)); return salida('Suma a tu pensión cada año', x, [['Tope anual', D.uit * 0.08], [`En ${k} años, con rentabilidad`, vf(0, x / 12, mensual(pos(v.r)), k * 12)]], [`Tus compras sumarían <strong>${$f(x)}</strong> al año.`, v.g * 12 > 8 * D.uit ? 'Llegas al tope: lo que compres de más no suma.' : 'Pide siempre boleta electrónica con tu DNI.']); },
    claves: [/aporte por consumo|1%.*(compras|boleta)/], desdeTexto: h => ({ g: primero(h) })
  });

  J({
    id: 'aporte-voluntario-afp', prioridad: 12, titulo: 'Aportes voluntarios a la AFP', corto: 'Cuánto crecen si pones un poco más.',
    desc: 'Calcula cuánto juntas con aportes voluntarios a tu AFP y cuánto más de pensión tendrías.',
    fuentes: [F.afp], ayuda: 'Los aportes voluntarios se suman a tu fondo y ganan la misma rentabilidad. Los que no tienen fin previsional se pueden retirar. Las AFP cobran una comisión por administrarlos, que varía según el fondo: réstala de la rentabilidad que escribas.',
    campos: [din('m', 'Aporte voluntario al mes', 150), num('a', 'Años', 15, 'años'), pct('r', 'Rentabilidad anual, sin comisión', 4)],
    calcular(v) { const k = Math.min(60, entero(v.a)) * 12; if (!(v.m > 0) || !k) return error('Completa aporte y años.'); const f = vf(0, v.m, mensual(pos(v.r)), k); return salida('Tendrías', f, [['Pusiste tú', v.m * k], ['Ganancia', f - v.m * k], ['Más pensión por mes, durante 20 años', U.pago(f, mensual(3), 240)]], `Con ${$f(v.m)} al mes juntas <strong>${$f(f)}</strong> en ${k / 12} años.`); },
    claves: [/aportes? voluntario/], desdeTexto: h => ({ m: primero(h), a: h.anios || undefined })
  });
})();
