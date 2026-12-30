/* Chile: AFP, pensión y salud. Cifras en cl.js. */
(function () {
  'use strict';
  const { $f, n, D, F, unico, topeAFP, liquido, entero, pos, parse, fecha, error, salida, R, din, pct, dt, num, op, siNo, campoAFP, COR, m0, NOTA_UF } = window.Calc.paises.cl.util;
  const P = d => R(Object.assign({ cat: 'jubilacion', prioridad: 5 }, d));
  const UF = D.uf;
  const sueldo = (v = 900000) => din('sueldo', 'Sueldo imponible', v);
  const dSueldo = h => m0(h) && { sueldo: m0(h) };
  const com = k => D.afp[k][1];
  /* Fondo al jubilar y pensión: aporte mensual, saldo y rentabilidad real anual */
  const futuro = (saldo, ap, r, meses) => { const i = Math.pow(1 + r / 100, 1 / 12) - 1, k = Math.pow(1 + i, meses); return saldo * k + (i ? ap * (k - 1) / i : ap * meses); };
  const renta = (fondo, r, anos) => { const i = Math.pow(1 + r / 100, 1 / 12) - 1, m = anos * 12; return i ? fondo * i / (1 - Math.pow(1 + i, -m)) : fondo / m; };
  const VIDA = { m: [60, 30], h: [65, 21] };
  const NOTA_PENSION = 'Es una estimación en pesos de hoy: la pensión real depende de las tablas de mortalidad, tu grupo familiar, la rentabilidad y la modalidad que elijas. Pide la simulación oficial en tu AFP o en la Superintendencia de Pensiones.';
  const pgu = (pb, edad) => { const m = edad >= 75 ? D.pgu.max : D.pgu.base; return pb <= D.pgu.inf ? m : pb >= D.pgu.sup ? 0 : m * (D.pgu.sup - pb) / (D.pgu.sup - D.pgu.inf); };

  P({ id: 'comparar-afp', prioridad: 1, titulo: 'Comparar AFP', corto: 'Cuál cobra menos', desc: 'Cuánto te descuenta cada AFP por comisión, al mes y al año.', fuentes: [F.previred],
    ayuda: ['El 10% va a tu cuenta en todas las AFP. Lo que cambia es la comisión, que se descuenta de tu sueldo y no de tus ahorros.', 'Fíjate también en la rentabilidad de tu fondo en varios años: una comisión baja no asegura mejor resultado.'],
    campos: [sueldo(), campoAFP()],
    calcular(v) { const b = Math.min(v.sueldo, topeAFP), L = Object.entries(D.afp).map(([k, [t, c]]) => ({ k, l: t, v: b * c / 100, yo: k === v.afp })).sort((a, b) => a.v - b.v), yo = L.find(x => x.yo), m = L[0];
      return salida('Tu comisión al mes', yo.v, [['La más barata', m.l], ['Su comisión', m.v], ['Diferencia al año', (yo.v - m.v) * 12]], yo.k === m.k ? 'Ya estás en la AFP con la comisión más baja.' : `Al cambiarte a ${m.l} tendrías <strong>${$f((yo.v - m.v) * 12)}</strong> más al año en tu sueldo líquido.`,
        { ranking: { titulo: 'Comisión mensual de cada AFP', filas: L.map(({ k, l, v }) => ({ id: k, l, v })), actual: v.afp } }); },
    claves: [/comparar afp/, /comisi[oó]n.*afp/, /\bafp\b/, /mejor afp/], desdeTexto: dSueldo });

  P({ id: 'cambiar-afp', prioridad: 5, titulo: 'Cambiarse de AFP', corto: 'Cuánto suma en los años', desc: 'Cuánto ahorras en comisiones si te cambias y lo guardas.', fuentes: [F.previred],
    ayuda: ['El ahorro en comisión llega a tu sueldo líquido. Aquí se muestra cuánto juntarías si lo pones en una cuenta de ahorro o APV con la rentabilidad que elijas.'],
    campos: [sueldo(), campoAFP('provida'), Object.assign(campoAFP('uno'), { id: 'nueva', label: 'AFP nueva', nota: '' }), num('anos', 'Años', 20, 'años'), pct('rent', 'Rentabilidad real anual', 3)],
    calcular(v) { const b = Math.min(v.sueldo, topeAFP), d = b * (com(v.afp) - com(v.nueva)) / 100, t = futuro(0, d, v.rent, pos(v.anos) * 12); return salida(d >= 0 ? 'Ahorro al mes' : 'Pagarías de más al mes', Math.abs(d), [['Al año', d * 12], [`En ${n(v.anos)} años, invertido`, t]], d > 0 ? `Si guardas esa diferencia juntas unos <strong>${$f(t)}</strong> en pesos de hoy.` : d < 0 ? 'La AFP nueva cobra una comisión más alta que la tuya.' : 'Las dos cobran lo mismo.'); },
    claves: [/cambi.*afp/] });

  P({ id: 'proyeccion-pension', prioridad: 1, titulo: 'Proyección de tu pensión', corto: 'Cuánto recibirías', desc: 'Estima tu pensión de la AFP según tu saldo, tu sueldo y tu edad.', fuentes: [F.reforma, F.pgu],
    ayuda: [NOTA_PENSION, 'No suma los nuevos aportes del empleador que van subiendo hasta 2033, así que con ellos la pensión puede ser algo mayor. La PGU se calcula aparte.'],
    campos: [op('sexo', 'Eres', 'h', [['h', 'Hombre'], ['m', 'Mujer']]), num('edad', 'Tu edad', 40, 'años'), num('jub', 'Edad en que te pensionas', 65, 'años'), din('saldo', 'Saldo actual en la AFP', 25000000), sueldo(), pct('dens', 'Meses del año que cotizas', 85, '100% si nunca tienes lagunas.'), pct('rent', 'Rentabilidad real anual', 4, 'Sobre la inflación.')],
    calcular(v) { const a = v.jub - v.edad; if (!(a > 0)) return error('La edad de pensión tiene que ser mayor que tu edad actual.'); const ap = Math.min(v.sueldo, topeAFP) * 0.1 * Math.min(100, pos(v.dens)) / 100, f = futuro(pos(v.saldo), ap, v.rent, a * 12), [e0, e1] = VIDA[v.sexo], vida = Math.max(8, e1 - (v.jub - e0) * 0.8), p = renta(f, 3, vida), g = v.jub >= 65 ? pgu(p, v.jub) : 0;
      return salida('Pensión estimada de tu AFP', p, [['Saldo al pensionarte', f], g && ['PGU estimada', g], ['Total con PGU', p + g], ['Comparada con tu sueldo imponible', (p + g) / v.sueldo * 100, 'pct']], [`Supone que recibes la pensión durante ${n(vida, 0)} años y que el saldo sigue rentando 3% real.`, v.jub < 65 ? 'La PGU se paga recién desde los 65 años.' : 'La PGU exige además no estar en el 10% más rico y cumplir los años de residencia.'], { barra: [['Pensión AFP', p, COR.a], ['PGU', g, COR.c]] }); },
    claves: [/pensi[oó]n/, /jubil/, /retir/], desdeTexto: h => Object.assign({}, m0(h) ? { sueldo: m0(h) } : {}, h.edad ? { edad: h.edad } : {}) });

  P({ id: 'postergar-pension', prioridad: 5, titulo: 'Postergar la pensión', corto: 'Cuánto sube si esperas', desc: 'Compara pensionarte ahora o seguir cotizando algunos años más.', fuentes: [F.reforma],
    ayuda: [NOTA_PENSION],
    campos: [op('sexo', 'Eres', 'm', [['m', 'Mujer'], ['h', 'Hombre']]), num('edad', 'Tu edad', 60, 'años'), din('saldo', 'Saldo en la AFP', 45000000), sueldo(800000), num('mas', 'Años que esperarías', 5, 'años'), pct('rent', 'Rentabilidad real anual', 4)],
    calcular(v) { const [e0, e1] = VIDA[v.sexo], vida = e => Math.max(8, e1 - (e - e0) * 0.8), p0 = renta(v.saldo, 3, vida(v.edad)), f = futuro(v.saldo, Math.min(v.sueldo, topeAFP) * 0.1, v.rent, pos(v.mas) * 12), p1 = renta(f, 3, vida(v.edad + v.mas)); return salida('Tu pensión sube cada mes', p1 - p0, [['Pensión si te pensionas ahora', p0], [`Pensión en ${n(v.mas)} años`, p1], ['Aumento', (p1 / p0 - 1) * 100, 'pct'], ['Pensiones que dejas de cobrar', p0 * 12 * pos(v.mas)]], `Esperar suma aportes, rentabilidad y acorta los años a financiar. Recuperas lo que no cobraste en unos ${n(p0 * v.mas / (p1 - p0), 0)} años de pensión, sin contar que mientras tanto sigues recibiendo tu sueldo.`); },
    claves: [/postergar/, /esperar.*(pensi|jubil)/] });

  P({ id: 'lagunas-previsionales', prioridad: 6, titulo: 'Lagunas previsionales', corto: 'Lo que cuesta no cotizar', desc: 'Cuánto baja tu fondo por los meses sin cotizar.', fuentes: [F.previred],
    ayuda: ['Los aportes de los primeros años pesan más porque rentan durante más tiempo. Puedes cubrir una laguna con cotizaciones voluntarias o APV.'],
    campos: [sueldo(700000), num('meses', 'Meses sin cotizar', 12, 'meses'), num('anos', 'Años que faltan para pensionarte', 25, 'años'), pct('rent', 'Rentabilidad real anual', 4)],
    calcular(v) { const ap = Math.min(v.sueldo, topeAFP) * 0.1 * pos(v.meses), f = ap * Math.pow(1 + v.rent / 100, pos(v.anos)); return salida('Tu fondo tendría de menos', f, [['Aportes que no hiciste', ap], ['Rentabilidad perdida', f - ap], ['Pensión que pierdes al mes, aprox.', renta(f, 3, 22)]], `Cada mes sin cotizar te cuesta unos ${$f(f / (v.meses || 1))} al llegar a la pensión.`); },
    claves: [/laguna/, /sin cotizar/] });

  P({ id: 'pgu', prioridad: 1, titulo: 'PGU: Pensión Garantizada Universal', corto: 'Cuánto te corresponde', desc: 'El monto de tu PGU según tu edad y tu pensión.', fuentes: [F.pgu],
    ayuda: [`Desde septiembre de 2026 el monto máximo es de ${$f(D.pgu.max)} para quienes tienen 75 años o más, y ${$f(D.pgu.base)} para el resto. En septiembre de 2027 todos pasan al monto mayor.`, 'Requisitos: 65 años o más, 20 años de residencia desde los 20 años de edad y 4 de los últimos 5, y no integrar un hogar del 10% más rico.', 'Los montos se reajustan el 1 de febrero de 2027.'],
    campos: [num('edad', 'Tu edad', 67, 'años'), din('pb', 'Tu pensión base', 400000, 'La que calcula el IPS con tu pensión, sin contar la PGU.')],
    calcular(v) { if (v.edad < 65) return error('La PGU se paga desde los 65 años.'); const g = pgu(pos(v.pb), v.edad), m = v.edad >= 75 ? D.pgu.max : D.pgu.base; return salida('Tu PGU al mes', g, [['Monto completo para tu edad', m], ['Total con tu pensión', g + pos(v.pb)], ['En el año', g * 12]], v.pb <= D.pgu.inf ? `Con una pensión base de hasta ${$f(D.pgu.inf)} recibes el monto completo.` : g ? `Tu pensión está entre ${$f(D.pgu.inf)} y ${$f(D.pgu.sup)}, así que recibes una parte.` : `Con una pensión base desde ${$f(D.pgu.sup)} no corresponde la PGU.`); },
    claves: [/\bpgu\b/, /garantizada universal/], desdeTexto: h => m0(h) && { pb: m0(h) } });

  P({ id: 'bono-anos-cotizados', prioridad: 3, titulo: 'Beneficio por años cotizados', corto: 'Hasta 2,5 UF al mes', desc: 'El pago mensual de la reforma por cada año que cotizaste.', fuentes: [F.reforma, { t: 'ChileAtiende: beneficio por años cotizados', url: 'https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones' }],
    ayuda: ['Son 0,1 UF al mes por año cotizado, con tope de 2,5 UF. Se exigen al menos 20 años de cotizaciones a los hombres y 10 a las mujeres, y tener 65 años.', 'El mínimo para las mujeres sube de a poco hasta 15 años en 2036.', NOTA_UF],
    campos: [op('sexo', 'Eres', 'm', [['m', 'Mujer'], ['h', 'Hombre']]), num('anos', 'Años cotizados', 22, 'años', 'Suma todos los meses y divide por 12.')],
    calcular(v) { const min = v.sexo === 'm' ? 10 : 20, a = entero(v.anos), u = a >= min ? Math.min(2.5, a * 0.1) : 0; return salida('Beneficio al mes', u * UF, [['En UF', u, 'num', 'UF'], ['En el año', u * UF * 12], ['Años que faltan para el mínimo', Math.max(0, min - a), 'num', 'años']], u ? `Por ${a} años recibes ${n(u, 1)} UF al mes, que se suman a tu pensión y a la PGU.` : `Necesitas al menos ${min} años cotizados.`); },
    claves: [/a[nñ]os cotizados/, /bono.*(cotiza|0[.,]1 uf)/] });

  P({ id: 'apv', prioridad: 3, titulo: 'APV: régimen A o B', corto: 'Cuál te conviene', desc: 'Compara la bonificación del 15% con la rebaja de impuestos.', fuentes: [F.previred, F.utm],
    ayuda: ['Régimen A: el Estado agrega 15% de lo que ahorras en el año, con tope de 6 UTM. Régimen B: tu aporte se descuenta de la renta y pagas menos impuesto ahora, pero tributa cuando lo retiras.', 'Tope del régimen B: 50 UF al mes por planilla o 600 UF al año.'],
    campos: [sueldo(1800000), din('ap', 'Ahorro mensual en APV', 100000), campoAFP()],
    calcular(v) { const a = Math.min(v.ap * 12 * 0.15, 6 * D.utm), base = liquido(v.sueldo, { afp: v.afp }).base, ded = Math.min(v.ap, 50 * UF), b = (unico(base) - unico(base - ded)) * 12; return salida(a >= b ? 'Conviene el régimen A' : 'Conviene el régimen B', Math.max(a, b), [['Bonificación con el A, al año', a], ['Impuesto que ahorras con el B, al año', b], ['Tu ahorro en el año', v.ap * 12]], a >= b ? 'Con tu tramo de impuesto, la bonificación del Estado rinde más. Además no pagas impuesto por el ahorro al retirarlo, solo por la ganancia.' : 'Tu tasa de impuesto supera el 15%, así que la rebaja vale más. Recuerda que los retiros anticipados del régimen B pagan una sobretasa.'); },
    claves: [/\bapv\b/, /ahorro previsional/], desdeTexto: dSueldo });

  P({ id: 'aporte-empleador-pensiones', prioridad: 5, titulo: 'Aporte del empleador a tu pensión', corto: 'De 3,5% a 8,5%', desc: 'Cómo sube el aporte de la reforma de pensiones año a año.', fuentes: [F.reforma],
    ayuda: ['La Ley 21.735 agrega una cotización que paga el empleador y no se descuenta de tu sueldo. Sube cada agosto hasta 8,5% en 2033.', 'El 3,5% actual se reparte así: 0,1% a tu cuenta, 0,9% a la cotización con rentabilidad protegida y 2,5% al seguro social, que incluye el seguro de invalidez.'],
    campos: [sueldo()],
    calcular(v) { const b = Math.min(v.sueldo, topeAFP), L = D.aporte.filter(x => x[0] >= 2026); return salida('Tu empleador aporta hoy', b * D.empleador / 100, L.slice(1).map(([y, p]) => [`Desde agosto de ${y} (${n(p)}%)`, b * p / 100]), `En 2033 el aporte será de <strong>${$f(b * 0.085)}</strong> al mes con este mismo sueldo.`); },
    claves: [/reforma.*pensi/, /aporte del empleador/], desdeTexto: dSueldo });

  P({ id: 'cotizacion-independientes', prioridad: 3, titulo: 'Cotizaciones de independientes', corto: 'Si das boletas', desc: 'Cuánto se destina a tu AFP y salud desde tus boletas de honorarios.', fuentes: [F.honor, { t: 'Tasas de la Operación Renta 2027 para honorarios', url: 'https://cenit.ai/blog/boleta-de-honorarios-2027' }],
    ayuda: ['La base es el 80% de tus honorarios brutos del año. Es obligatorio si superan 5 sueldos mínimos.', 'Con cobertura total se cotiza por toda la base. En la parcial eliges cotizar menos en salud y pensión: te devuelven más, pero con licencias y pensión más bajas. Como el porcentaje de cobertura parcial cambia cada año, aquí se muestra solo la total.'],
    campos: [din('honor', 'Honorarios brutos del año 2026', 14400000), campoAFP()],
    calcular(v) { if (v.honor < 5 * D.imm) return salida('Cotizaciones obligatorias', 0, [['Mínimo anual para estar obligado', 5 * D.imm]], 'Con ese ingreso no estás obligado a cotizar y te devuelven toda la retención que no cubra impuestos.'); const b = Math.min(v.honor * 0.8, topeAFP * 12), t = [['Seguro de invalidez (1,62%)', 1.62], ['Accidentes del trabajo (0,9%)', 0.9], ['Ley SANNA (0,03%)', 0.03], ['Salud (7%)', 7], [`AFP (${n(10 + com(v.afp))}%)`, 10 + com(v.afp)]], tot = t.reduce((a, x) => a + b * x[1] / 100, 0), ret = v.honor * 0.1525;
      return salida('Cotizaciones del año', tot, [['Base (80% de los honorarios)', b], ...t.map(([l, p]) => [l, b * p / 100]), ['Retención que ya te hicieron (15,25%)', ret]], ret >= tot ? `La retención alcanza y sobran ${$f(ret - tot)} antes de impuestos.` : `La retención no alcanza por ${$f(tot - ret)}. Se paga hasta donde llega, en el orden que fija la ley.`); },
    claves: [/cotiza.*(independiente|honorarios)/, /independiente/], desdeTexto: h => m0(h) && { honor: m0(h) } });

  P({ id: 'isapre-siete-por-ciento', prioridad: 4, titulo: 'Tu 7% y el plan de isapre', corto: 'Cuánto pagas de adicional', desc: 'Si tu plan cuesta más o menos que tu 7% de salud.', fuentes: [F.previred, F.uf],
    ayuda: ['Si el plan cuesta más que tu 7% pagas la diferencia. Desde la Ley Corta de Isapres de 2024, los planes que costaban menos que el 7% se ajustaron a ese valor: si el tuyo sale menos, confírmalo con tu isapre.', NOTA_UF],
    campos: [sueldo(1200000), num('plan', 'Precio de tu plan, con GES', 3.2, 'UF')],
    calcular(v) { const l = Math.min(v.sueldo, topeAFP) * 0.07, p = pos(v.plan) * UF, d = p - l; return salida(d > 0 ? 'Pagas de adicional' : 'Tu 7% cubre el plan y sobran', Math.abs(d), [['Tu 7% legal', l], ['Precio de tu plan', p], ['Plan como parte de tu sueldo', p / v.sueldo * 100, 'pct'], ['Sueldo en que tu 7% cubre el plan', p / 0.07]], d > 0 ? `Además del 7% te descuentan ${$f(d)} al mes, ${$f(d * 12)} al año.` : 'Tu cotización legal cubre el plan completo.'); },
    claves: [/isapre/, /7 ?%/, /plan de salud/], desdeTexto: dSueldo });

  P({ id: 'tramo-fonasa', prioridad: 3, titulo: 'Tramo de Fonasa', corto: 'A, B, C o D', desc: 'En qué tramo quedas según tu ingreso y tus cargas.', fuentes: [{ t: 'Superintendencia de Salud: tramos de Fonasa', url: 'https://www.superdesalud.gob.cl/preguntas-frecuentes/como-se-clasifican-los-beneficiarios-de-fonasa-segun-su-tramo/' }, F.imm],
    ayuda: ['La atención en la red pública es gratis para todos los tramos desde 2022. El tramo importa para comprar bonos en la Modalidad Libre Elección, que no está disponible en el tramo A.', 'Los límites siguen al sueldo mínimo y cambian cuando este se reajusta.'],
    campos: [din('ing', 'Ingreso imponible mensual', 700000), num('cargas', 'Cargas legales', 1, 'cargas')],
    calcular(v) { let t = !(v.ing > 0) ? 'A' : v.ing <= D.imm ? 'B' : v.ing <= 808187 ? 'C' : 'D'; const o = t; if (entero(v.cargas) >= 3) t = { D: 'C', C: 'B' }[t] || t; return salida('Tu tramo', t, [['Tramo B hasta', D.imm], ['Tramo C hasta', 808187], ['Tu 7% de salud', Math.min(v.ing, topeAFP) * 0.07]], t !== o ? `Por tener 3 o más cargas bajas del tramo ${o} al ${t}.` : t === 'A' ? 'El tramo A es para quienes no tienen ingresos o reciben ciertos beneficios del Estado.' : 'Con 3 o más cargas bajas un tramo.', { f: 'texto' }); },
    claves: [/fonasa/], desdeTexto: h => m0(h) && { ing: m0(h) } });

  P({ id: 'edad-para-jubilar', prioridad: 4, titulo: 'Cuándo te puedes jubilar', corto: 'Fecha y trabajo pesado', desc: 'La fecha en que cumples la edad legal, con rebaja por trabajo pesado.', fuentes: [{ t: 'Superintendencia de Pensiones: trabajo pesado', url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9918.html' }],
    ayuda: ['La edad legal es de 60 años para las mujeres y 65 para los hombres. Puedes seguir trabajando después, con o sin pensión.', 'En trabajos calificados como pesados se rebajan 2 años por cada 5 si la cotización extra es de 2%, con máximo de 10, o 1 año por cada 5 si es de 1%, con máximo de 5. Exige 20 años de cotizaciones.'],
    campos: [dt('nac', 'Fecha de nacimiento', '1975-06-15'), op('sexo', 'Eres', 'h', [['h', 'Hombre'], ['m', 'Mujer']]), num('pesado', 'Años en trabajo pesado (2%)', 0, 'años'), num('menos', 'Años en trabajo menos pesado (1%)', 0, 'años')],
    calcular(v) { const b = parse(v.nac); if (!b) return error('Elige tu fecha de nacimiento.'); const l = v.sexo === 'm' ? 60 : 65, r = Math.min(10, Math.floor(pos(v.pesado) / 5) * 2 + Math.min(5, Math.floor(pos(v.menos) / 5))), d = new Date(b.getFullYear() + l - r, b.getMonth(), b.getDate()), g = new Date(b.getFullYear() + 65, b.getMonth(), b.getDate()); return salida('Te puedes pensionar desde el', fecha(d), [['Edad', l - r, 'num', 'años'], ['Rebaja por trabajo pesado', r, 'num', 'años'], ['PGU desde', fecha(g)]], v.sexo === 'm' ? 'Aunque la edad legal es 60, la PGU y el beneficio por años cotizados se pagan desde los 65.' : 'A esa misma edad puedes pedir la PGU, si cumples los demás requisitos.'); },
    claves: [/cu[aá]ndo me (jubilo|pensiono)/, /edad.*(jubil|pensi)/, /trabajo pesado/] });

  P({ id: 'pension-sobrevivencia', prioridad: 6, titulo: 'Pensión de sobrevivencia', corto: 'Viudez y orfandad', desc: 'Qué parte de la pensión recibe cada familiar.', fuentes: [{ t: 'Superintendencia de Pensiones: pensión de sobrevivencia', url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-2959.html' }],
    ayuda: ['El cónyuge o conviviente civil recibe 60% de la pensión de referencia, o 50% si hay hijos en común con derecho. Cada hijo recibe 15% hasta los 18 años, o 24 si estudia.', 'Para quien cotizaba, la pensión de referencia es 70% del ingreso base. Para un pensionado, es su propia pensión.'],
    campos: [op('caso', 'La persona fallecida', 'act', [['act', 'Estaba cotizando'], ['pen', 'Ya estaba pensionada']]), din('ing', 'Su ingreso promedio o pensión', 900000), siNo('cony', '¿Hay cónyuge o conviviente civil?', 'si'), num('hijos', 'Hijos con derecho', 1, 'hijos')],
    calcular(v) { const ref = v.ing * (v.caso === 'act' ? 0.7 : 1), h = entero(v.hijos), c = v.cony === 'si' ? (h ? 0.5 : 0.6) : 0, t = c + h * 0.15, k = t > 1 ? 1 / t : 1; return salida('Total para la familia al mes', ref * t * k, [['Pensión de referencia', ref], c && ['Cónyuge o conviviente', ref * c * k], h && ['Cada hijo', ref * 0.15 * k]], t > 1 ? 'Los porcentajes suman más de 100%, así que se reducen en proporción.' : 'Es una referencia: en pensiones por retiro programado, el monto depende del saldo que quede.'); },
    claves: [/sobrevivencia/, /viudez/, /orfandad/, /falleci/] });

  P({ id: 'pension-invalidez', prioridad: 6, titulo: 'Pensión de invalidez', corto: 'Total o parcial', desc: 'La referencia de la pensión de invalidez de quien está cotizando.', fuentes: [{ t: 'Superintendencia de Pensiones: pensión de invalidez', url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-2959.html' }, F.pgu],
    ayuda: ['La invalidez total supone perder dos tercios o más de la capacidad de trabajo, y paga 70% del ingreso base. La parcial va de la mitad a menos de dos tercios y paga 50%.', 'El ingreso base es el promedio de tus rentas imponibles de los últimos 10 años: los meses sin cotizar lo bajan.', `Quien no tiene pensión puede pedir la Pensión Básica Solidaria de Invalidez, de ${$f(D.pgu.max)}.`],
    campos: [din('ing', 'Ingreso promedio cuando cotizabas', 800000), num('meses', 'Meses cotizados en los últimos 10 años', 100, 'meses', 'Máximo 120.'), op('tipo', 'Grado', '70', [['70', 'Total'], ['50', 'Parcial']])],
    calcular(v) { const b = Math.min(v.ing, topeAFP) * Math.min(120, pos(v.meses)) / 120, p = b * +v.tipo / 100; return salida('Pensión de referencia', p, [['Ingreso base', b], ['Porcentaje', +v.tipo, 'pct']], 'El grado lo define la Comisión Médica de la Superintendencia de Pensiones. Si es parcial, el dictamen es transitorio y se revisa a los 3 años. Si es total, es definitivo.'); },
    claves: [/invalidez/] });
})();
