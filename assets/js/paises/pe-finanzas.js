/* Perú: créditos, ahorro, vivienda y dólar */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, neto, entero, pos, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, sis, COR, primero } = U;
  const G = d => R(Object.assign({ cat: 'finanzas' }, d));
  const usd = x => $f(x, 'usd');
  const F_TASA = { t: 'Infobae: tasas máximas del BCRP', url: 'https://www.infobae.com/peru/2026/10/14/creditos-en-dolares-podran-costar-mas-del-doble-desde-noviembre/' }, F_TARJ = { t: 'Tasas de tarjetas de crédito en Perú', url: 'https://www.rankia.pe/' }, F_HIP = { t: 'Tasas de crédito hipotecario', url: 'https://eximiahaus.pe/' }, F_BBP = { t: 'El Peruano: Bono del Buen Pagador', url: 'https://elperuano.pe/noticia/298471-compra-tu-vivienda-con-apoyo-del-estado-revisa-los-nuevos-montos-del-bono-del-buen-pagador' }, F_TP = { t: 'Techo Propio: bonos y requisitos', url: 'https://perugestiona.pe/bonos-del-estado/bono-techo-propio/' }, F_PF = { t: 'Tasas de depósitos a plazo fijo', url: 'https://comparabancaperu.com/' }, F_DOL = { t: 'Tipo de cambio en Perú', url: 'https://tucambista.pe/' };
  const tea = (v, nota) => pct('t', 'TEA', v, nota || 'Tasa efectiva anual de tu contrato.');

  G({
    id: 'prestamo-personal', prioridad: 9, titulo: 'Préstamo personal: cuota y costo total', corto: 'Con TEA, desgravamen y TCEA.',
    desc: 'Calcula la cuota de un préstamo personal en Perú, cuánto pagas de intereses y la TCEA con el seguro de desgravamen.',
    fuentes: [F_TASA], ayuda: `La TEA es la tasa de interés. La TCEA suma seguros y comisiones, y es la que sirve para comparar bancos. La ley pone un techo: ${n(D.tasaMax.s)}% en soles para los créditos de consumo, de noviembre de 2026 a abril de 2027.`,
    campos: [din('m', 'Monto', 10000), tea(35), num('k', 'Meses', 24, 'meses'), pct('d', 'Seguro de desgravamen al mes', 0.08), din('c', 'Otros cargos al mes', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0) || !k) return error('Completa monto y meses.'); const i = mensual(pos(v.t)) + pos(v.d) / 100, q = pago(v.m, i, k) + pos(v.c), t = alAnio(tasaDe(v.m, q, k)); return salida('Cuota mensual', q, [['Pagas en total', q * k], ['Intereses y seguros', q * k - v.m], ['TCEA', t, 'pct']], [`Por ${$f(v.m)} devuelves <strong>${$f(q * k)}</strong> en ${k} meses.`, pos(v.t) > D.tasaMax.s ? 'Ojo: esa tasa pasa el máximo legal.' : ''], { barra: [['Préstamo', v.m, COR.a], ['Intereses y seguros', q * k - v.m, COR.b]] }); },
    claves: [/prestamo|\btcea\b|\btea\b|credito personal/], desdeTexto: h => ({ m: primero(h), k: h.meses || undefined, t: h.pct || undefined })
  });

  G({
    id: 'tarjeta-pago-minimo', prioridad: 9, titulo: 'Pagar el mínimo de la tarjeta', corto: 'Cuánto tardas y cuánto pagas de más.',
    desc: 'Calcula cuánto tiempo y dinero cuesta pagar solo el mínimo de tu tarjeta de crédito en Perú, y cuánto ahorras con una cuota fija.',
    fuentes: [F_TARJ, F_TASA], ayuda: `El pago mínimo es una treintaiseisava parte de la deuda más los intereses. La TEA promedio de las tarjetas fue de ${n(D.tarjeta)}% en octubre de 2026: escribe la de tu estado de cuenta. Suponemos que no compras más con la tarjeta.`,
    campos: [din('m', 'Deuda', 5000), tea(D.tarjeta), din('f', 'Cuota fija que podrías pagar', 450), din('min', 'Mínimo en soles', 30)],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe tu deuda.'); const i = mensual(pos(v.t)); let s = v.m, k = 0, int = 0, prim = 0; while (s > 0.5 && k < 600) { const x = s * i, p = Math.min(s + x, Math.max(pos(v.min), s / 36 + x)); if (!k) prim = p; int += x; s = s + x - p; k++; }
      let k2 = 0, i2 = 0; s = v.m; if (v.f > v.m * i) while (s > 0.5 && k2 < 600) { const x = s * i; i2 += x; s = Math.max(0, s + x - v.f); k2++; }
      return salida('Intereses pagando el mínimo', int, [['Primer pago mínimo', prim], ['Tiempo para terminar', k / 12, 'num', 'años'], k2 && ['Con cuota fija terminas en', k2, 'num', 'meses'], k2 && ['Intereses con cuota fija', i2], k2 && ['Ahorras', int - i2]], [`Pagando el mínimo tardas ${n(k / 12, 1)} años y pagas <strong>${$f(int)}</strong> de intereses.`, k2 ? `Con ${$f(v.f)} fijos terminas en ${k2} meses.` : 'Esa cuota fija no alcanza ni para los intereses: súbela.']);
    },
    claves: [/pago minimo|tarjeta de credito/], desdeTexto: h => ({ m: primero(h), f: h.montos[1] })
  });

  G({
    id: 'tasa-maxima', prioridad: 11, titulo: 'Tasa máxima legal de interés', corto: '¿Te cobran más de lo permitido?',
    desc: 'Revisa si la tasa de tu préstamo pasa el máximo que fija el Banco Central de Reserva del Perú.',
    fuentes: [F_TASA], ayuda: `Del 1 de noviembre de 2026 al 30 de abril de 2027 el máximo es ${n(D.tasaMax.s)}% al año en soles y ${n(D.tasaMax.d)}% en dólares, para créditos de consumo, de consumo de bajo monto y para pequeñas y microempresas. Vale para bancos, financieras, cajas y empresas de crédito. Cobrar más puede ser delito de usura.`,
    campos: [din('m', 'Dinero que recibiste', 1000), din('q', 'Cuota mensual', 180), num('k', 'Cantidad de cuotas', 8), op('d', 'Moneda', 's', [['s', 'Soles'], ['d', 'Dólares']])],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.q > 0) || !k) return error('Completa los datos.'); if (v.q * k <= v.m) return error('Las cuotas suman menos que el préstamo: revisa los montos.'); const t = alAnio(tasaDe(v.m, v.q, k)), mx = D.tasaMax[v.d], c = pago(v.m, mensual(mx), k); return salida('Te cobran al año', t, [['Máximo legal', mx, 'pct'], ['Cuota máxima legal', c], ['Pagas de más por mes', Math.max(0, v.q - c)]], t > mx ? `La tasa es de <strong>${n(t, 1)}%</strong>: pasa el máximo. Puedes reclamar en Indecopi o la SBS. Si la cuota incluye seguros, réstalos primero.` : `Está dentro del límite legal: <strong>${n(t, 1)}%</strong> al año. Eso no quiere decir que sea barato.`, { f: 'pct' }); },
    claves: [/tasa maxima|usura|gota a gota/], desdeTexto: h => ({ m: primero(h), q: h.montos[1] })
  });

  G({
    id: 'credito-hipotecario', prioridad: 9, titulo: 'Crédito hipotecario', corto: 'Cuota, seguros e intereses.',
    desc: 'Calcula la cuota de un crédito hipotecario en Perú con seguros, cuánto pagas de intereses y qué sueldo te van a pedir.',
    fuentes: [F_HIP], ayuda: `La tasa promedio en soles fue de ${n(D.hipoteca)}% al año a setiembre de 2026. El desgravamen se cobra sobre el saldo y el seguro del inmueble, sobre su valor: usamos porcentajes de referencia que puedes cambiar. Los bancos suelen aceptar cuotas de hasta 30% a 40% de tu ingreso neto.`,
    campos: [din('p', 'Precio de la vivienda', 350000), pct('i', 'Cuota inicial', 10), tea(D.hipoteca), num('a', 'Plazo', 20, 'años'), pct('d', 'Desgravamen al mes', 0.03), pct('s', 'Seguro del inmueble al mes', 0.02)],
    calcular(v) { const m = pos(v.p) * (1 - Math.min(99, pos(v.i)) / 100), k = entero(v.a) * 12; if (!m || !k) return error('Completa precio y plazo.'); const q = pago(m, mensual(pos(v.t)) + pos(v.d) / 100, k), s = v.p * pos(v.s) / 100, c = q + s; return salida('Cuota mensual', c, [['Cuota inicial', v.p - m], ['Préstamo', m], ['Seguro del inmueble', s], ['Pagas en total al banco', c * k], ['Intereses y seguros', c * k - m], ['TCEA', alAnio(tasaDe(m, c, k)), 'pct'], ['Ingreso neto que te pedirán', c / 0.35]], `Pagarías <strong>${$f(c)}</strong> al mes durante ${entero(v.a)} años.`, { barra: [['Préstamo', m, COR.a], ['Intereses y seguros', c * k - m, COR.b]] }); },
    claves: [/hipotec/], desdeTexto: h => ({ p: primero(h), a: h.anios || undefined })
  });

  G({
    id: 'cuanto-me-prestan', prioridad: 10, titulo: 'Cuánto me presta el banco para una casa', corto: 'Según tu ingreso y tus deudas.',
    desc: 'Estima cuánto te prestaría un banco en Perú para comprar vivienda con tu sueldo, tus deudas y el plazo.',
    fuentes: [F_HIP], ayuda: 'Los bancos miran que todas tus cuotas no pasen de una parte de tu ingreso neto, por lo general entre 30% y 40%. Es una estimación: también cuentan tu historial en la central de riesgos, tu edad y la antigüedad en el trabajo.',
    campos: [din('n', 'Ingreso neto familiar', 4500), din('d', 'Cuotas que ya pagas', 300), pct('p', 'Parte del ingreso para cuotas', 35), tea(D.hipoteca), num('a', 'Plazo', 20, 'años'), din('i', 'Ahorro para la inicial', 40000)],
    calcular(v) { const c = pos(v.n) * pos(v.p) / 100 - pos(v.d), k = entero(v.a) * 12; if (!k || !(v.n > 0)) return error('Completa ingreso y plazo.'); if (c <= 0) return error('Tus cuotas actuales ya ocupan todo el margen: primero baja esas deudas.'); const m = c / pago(1, mensual(pos(v.t)) + 0.0003, k), mx = Math.min(m + pos(v.i), pos(v.i) / 0.1 || m); return salida('Te prestarían cerca de', m, [['Cuota que puedes pagar', c], ['Vivienda que alcanzas', mx], ['Inicial de 10% para ese precio', mx * 0.1]], `Con una cuota de ${$f(c)} accedes a un préstamo de unos <strong>${$f(m)}</strong>.`); },
    claves: [/cuanto me (presta|prestan|prestarian)/], desdeTexto: h => ({ n: primero(h) })
  });

  const bbp = p => { if (p < D.bbpMin) return 0; const t = D.bbp.find(x => p <= x[0]); return t ? t[1] : 0; };
  G({
    id: 'mivivienda', prioridad: 9, titulo: 'Nuevo Crédito Mivivienda y Bono del Buen Pagador', tituloCorto: 'Mivivienda y Bono del Buen Pagador', corto: 'Tu bono según el precio de la casa.',
    desc: 'Calcula el Bono del Buen Pagador que te toca con el Nuevo Crédito Mivivienda y cuánto queda tu cuota.',
    fuentes: [F_BBP], ayuda: `El bono depende del precio: ${D.bbp.map((b, k) => `${$f(b[1])} hasta ${$f(b[0])}`).join(', ')}. La vivienda tiene que costar por lo menos ${$f(D.bbpMin)} y no puedes tener otra ni haber recibido un bono del Estado. La inicial mínima es 7.5%. Las viviendas sostenibles y algunos grupos reciben un monto mayor, que no sumamos.`,
    campos: [din('p', 'Precio de la vivienda', 220000), pct('i', 'Cuota inicial', 10), tea(8.5), num('a', 'Plazo', 20, 'años')],
    calcular(v) { const k = entero(v.a) * 12; if (!(v.p > 0) || !k) return error('Completa precio y plazo.'); const b = bbp(v.p), ini = v.p * pos(v.i) / 100, m = Math.max(0, v.p - ini - b), i = mensual(pos(v.t)) + 0.0003, q = pago(m, i, k), q0 = pago(v.p - ini, i, k); return salida('Tu bono', b, [['Cuota inicial', ini], ['Préstamo con el bono', m], ['Cuota aproximada', q], ['Cuota sin el bono', q0], ['Ahorras por mes', q0 - q]], [b ? `Te corresponde un bono de <strong>${$f(b)}</strong>. La cuota sería de unos ${$f(q)}.` : v.p < D.bbpMin ? `Por menos de ${$f(D.bbpMin)} no hay Bono del Buen Pagador: mira Techo Propio.` : 'El precio pasa el máximo del programa: no hay bono.', pos(v.i) < 7.5 ? 'Ojo: la inicial mínima es de 7.5%.' : '']); },
    claves: [/mi ?vivienda|buen pagador|\bbbp\b/], desdeTexto: h => ({ p: primero(h) })
  });

  G({
    id: 'techo-propio', prioridad: 9, titulo: 'Techo Propio: bono y requisitos', corto: 'Comprar, construir o mejorar.',
    desc: 'Revisa si tu familia puede acceder a Techo Propio y cuánto recibiría para comprar, construir o mejorar su vivienda.',
    fuentes: [F_TP], ayuda: 'Construir en tu terreno: S/ 33,000, con ingreso familiar de hasta S/ 2,706 al mes. Comprar: hasta S/ 52,250, con ingreso de hasta S/ 3,715 y un ahorro mínimo de 3% del precio. Mejorar: S/ 12,650, con ingreso de hasta S/ 2,706. No tienes que haber recibido otro bono de vivienda. Los topes pueden ser distintos en algunas regiones y dependen de cada convocatoria.',
    campos: [op('t', 'Quieres', 'csp', [['csp', 'Construir en tu terreno'], ['cvn', 'Comprar una vivienda'], ['mv', 'Mejorar tu casa']]), din('i', 'Ingreso familiar mensual', 2200), din('p', 'Precio de la vivienda', 130000, 'Solo si compras.'), siNo('b', '¿Ya recibiste un bono de vivienda?')],
    calcular(v) { const [b, mx] = { csp: [33000, 2706], cvn: [52250, 3715], mv: [12650, 2706] }[v.t], ok = pos(v.i) <= mx && v.b === 'no', ah = v.t === 'cvn' ? pos(v.p) * 0.03 : 0; return salida(v.t === 'cvn' ? 'Bono de hasta' : 'Bono', ok ? b : 0, [['Ingreso máximo', mx], ah && ['Ahorro mínimo', ah], ah && ok && ['Te falta financiar', Math.max(0, pos(v.p) - b - ah)]], ok ? `Podrías recibir <strong>${$f(b)}</strong>. Inscríbete cuando abra la convocatoria de tu zona.` : v.b === 'si' ? 'Quien ya recibió un bono de vivienda del Estado no puede pedir otro.' : `Tu ingreso pasa el máximo de ${$f(mx)}. Mira el crédito Mivivienda.`); },
    claves: [/techo propio/], desdeTexto: h => ({ i: primero(h) })
  });

  G({
    id: 'credito-vehicular', prioridad: 10, titulo: 'Crédito vehicular', corto: 'La cuota y lo que cuesta de verdad.',
    desc: 'Calcula la cuota de un crédito vehicular en Perú con seguro, y cuánto terminas pagando por el auto.',
    fuentes: [F_TASA], ayuda: 'Los bancos exigen un seguro contra todo riesgo mientras dure el crédito y muchas veces lo cargan en la cuota. Pide la TCEA para comparar y pregunta si hay cuota final (compra inteligente), que baja la mensualidad pero deja una deuda al terminar.',
    campos: [din('p', 'Precio del auto', 70000), pct('i', 'Cuota inicial', 20), tea(14), num('k', 'Meses', 48, 'meses'), din('s', 'Seguro al mes', 250), pct('f', 'Cuota final', 0, 'Parte del precio que queda para el último mes.')],
    calcular(v) { const k = entero(v.k); if (!(v.p > 0) || !k) return error('Completa precio y meses.'); const m = v.p * (1 - Math.min(99, pos(v.i)) / 100), i = mensual(pos(v.t)), fin = v.p * pos(v.f) / 100, q = pago(m - fin * Math.pow(1 + i, -k), i, k) + pos(v.s), t = v.p - m + q * k + fin; return salida('Pago mensual', q, [['Cuota inicial', v.p - m], ['Préstamo', m], fin && ['Cuota final', fin], ['Pagas en total', t], ['Cuesta de más', t - v.p]], `Pagas <strong>${$f(q)}</strong> al mes. El auto de ${$f(v.p)} termina costando ${$f(t)}.`); },
    claves: [/credito vehicular|(credito|prestamo).*(auto|carro)|compra inteligente/], desdeTexto: h => ({ p: primero(h) })
  });

  G({
    id: 'deposito-plazo-fijo', prioridad: 9, titulo: 'Depósito a plazo fijo', corto: 'Cuánto ganas y si le gana a la inflación.',
    desc: 'Calcula cuánto ganas con un depósito a plazo fijo en Perú, con bancos y cajas municipales, y compáralo con la inflación.',
    fuentes: [F_PF, { t: 'INEI: inflación de noviembre de 2026', url: 'https://amcham.org.pe/news/inflacion-anual-alcanza-627-en-noviembre-ante-fuerte-incremento-de-precios-de-alimentos/' }], ayuda: `Las cajas municipales suelen pagar más que los bancos grandes: a un año había tasas de 7% a 8.5% en cajas como Arequipa, Huancayo, Piura, Tacna, Trujillo e Ica, a fines de 2026. Los intereses de depósitos no pagan impuesto a la renta para personas. El Fondo de Seguro de Depósitos cubre bancos, financieras y cajas hasta un monto por persona y entidad. La inflación fue de ${D.inflacion}% anual.`,
    campos: [din('m', 'Monto', 10000), pct('t', 'TREA', 7.5, 'Tasa de rendimiento efectivo anual.'), num('d', 'Días', 360, 'días'), pct('i', 'Inflación anual esperada', D.inflacion)],
    calcular(v) { if (!(v.m > 0 && v.d > 0)) return error('Completa monto y días.'); const f = v.m * Math.pow(1 + pos(v.t) / 100, v.d / 360), inf = v.m * Math.pow(1 + pos(v.i) / 100, v.d / 360); return salida('Ganas', f - v.m, [['Recibes al final', f], ['Necesitas para empatar la inflación', inf], ['Ganancia real', f - inf]], f > inf ? `Ganas <strong>${$f(f - v.m)}</strong>, y ${$f(f - inf)} por encima de la inflación.` : `Ganas ${$f(f - v.m)}, pero <strong>pierdes poder de compra</strong>: los precios suben más.`); },
    claves: [/plazo fijo|deposito|ahorr.*(banco|caja)|\btrea\b/], desdeTexto: h => ({ m: primero(h), t: h.pct || undefined })
  });

  G({
    id: 'adelantar-cuotas', prioridad: 11, titulo: 'Prepagar un préstamo', corto: '¿Reducir plazo o reducir cuota?',
    desc: 'Calcula cuánto ahorras al adelantar dinero de tu préstamo en Perú si eliges reducir el plazo o la cuota.',
    fuentes: [{ t: 'SBS: pago anticipado y adelanto de cuotas', url: 'https://www.sbs.gob.pe/usuarios' }], ayuda: 'Hay dos formas. El pago anticipado baja la deuda y los intereses: tú eliges reducir el plazo o la cuota. El adelanto de cuotas solo paga por anticipado las próximas y no ahorra intereses. Pide siempre “pago anticipado”. Es gratis: no te pueden cobrar penalidad.',
    campos: [din('s', 'Saldo que debes', 15000), tea(25), num('k', 'Cuotas que faltan', 30), din('a', 'Dinero que adelantas', 3000)],
    calcular(v) { const k = entero(v.k), i = mensual(pos(v.t)); if (!(v.s > 0) || !k) return error('Completa saldo y cuotas.'); if (pos(v.a) >= v.s) return salida('Terminas la deuda', v.s, [['Intereses que no pagas', pago(v.s, i, k) * k - v.s]], 'Con ese dinero cancelas todo el préstamo.'); const q = pago(v.s, i, k), s = v.s - pos(v.a), k2 = i ? -Math.log(1 - s * i / q) / Math.log(1 + i) : s / q, i0 = q * k - v.s, ia = q * k2 - s, qb = pago(s, i, k), ib = qb * k - s; return salida('Ahorras si reduces el plazo', i0 - ia, [['Cuota actual', q], ['Terminas en', Math.ceil(k2 - 1e-9), 'num', 'cuotas'], ['Ahorras si reduces la cuota', i0 - ib], ['Cuota nueva', qb]], `Reducir el plazo ahorra <strong>${$f(i0 - ia)}</strong>; reducir la cuota, ${$f(i0 - ib)}.`); },
    claves: [/prepag|adelantar (cuotas|pago)|pago anticipado/], desdeTexto: h => ({ s: primero(h), a: h.montos[1] })
  });

  G({
    id: 'cuotas-o-contado', prioridad: 11, titulo: '¿Cuotas o precio al contado?', corto: 'Compara el descuento con las cuotas.',
    desc: 'Compara el precio al contado o con oferta contra las cuotas con tarjeta en Perú y mira cuál sale mejor.',
    fuentes: [F_PF], ayuda: 'Pasa todas las cuotas a dinero de hoy con lo que ganaría tu plata ahorrada. “Cuotas sin intereses” conviene si el precio es el mismo que al contado. Pregunta si la tarjeta cobra membresía o seguro.',
    campos: [din('c', 'Precio al contado', 1500), din('q', 'Valor de cada cuota', 140), num('k', 'Cantidad de cuotas', 12), pct('t', 'Lo que gana tu dinero al año', 6)],
    calcular(v) { const k = entero(v.k); if (!(v.c > 0 && v.q > 0) || !k) return error('Completa los datos.'); const i = mensual(pos(v.t)), va = i ? v.q * (1 - Math.pow(1 + i, -k)) / i : v.q * k, t = v.q * k > v.c ? alAnio(tasaDe(v.c, v.q, k)) : 0; return salida(va < v.c ? 'Convienen las cuotas por' : 'Conviene el contado por', Math.abs(v.c - va), [['Suma de las cuotas', v.q * k], ['Cuotas en dinero de hoy', va], ['Tasa escondida en las cuotas', t, 'pct']], va < v.c ? 'Las cuotas salen <strong>más baratas</strong> en dinero de hoy, si ahorras lo que no pagas.' : `Al contado ahorras <strong>${$f(va - v.c)}</strong>. Las cuotas esconden una tasa de ${n(t, 1)}% al año.`); },
    claves: [/cuotas o contado|contado o cuotas|sin intereses/], desdeTexto: h => ({ c: primero(h), q: h.montos[1] })
  });

  G({
    id: 'junta', prioridad: 12, titulo: 'Junta o pandero', corto: 'Qué turno conviene y cuánto recibes.',
    desc: 'Organiza una junta o pandero: cuánto recibe cada uno, cuándo termina y qué gana quien cobra primero.',
    fuentes: [F_PF, F_TASA], ayuda: 'En una junta todos ponen lo mismo cada periodo y uno se lleva el pozo. Quien cobra primero recibe un préstamo sin intereses y quien cobra último, un ahorro sin ganancia. El riesgo es que alguien deje de pagar después de cobrar: no hay una entidad que responda.',
    campos: [din('m', 'Aporte de cada uno', 200), num('p', 'Participantes', 10), op('f', 'Cada cuánto', '30', [['7', 'Semanal'], ['15', 'Quincenal'], ['30', 'Mensual']]), num('t', 'Tu turno', 3), pct('r', 'Lo que ganaría tu dinero al año', 6)],
    calcular(v) { const p = entero(v.p), t = Math.min(p, Math.max(1, entero(v.t))); if (!(v.m > 0) || p < 2) return error('Completa aporte y participantes.'); const i = Math.pow(1 + pos(v.r) / 100, v.f / 365) - 1, pozo = v.m * p; let x = pozo * Math.pow(1 + i, p - t); for (let k = 1; k <= p; k++) x -= v.m * Math.pow(1 + i, p - k); return salida('Recibes en tu turno', pozo, [['Tú pones en total', pozo], ['Cobras en', t * v.f / 30, 'num', 'meses'], ['Termina en', p * v.f / 30, 'num', 'meses'], [x >= 0 ? 'Ventaja de cobrar antes' : 'Dejas de ganar por esperar', Math.abs(x)]], `Recibes <strong>${$f(pozo)}</strong> en el turno ${t} de ${p}.`); },
    claves: [/\bjunta\b|pandero/], desdeTexto: h => ({ m: primero(h), p: undefined })
  });

  G({
    id: 'empeno-de-joyas', prioridad: 13, titulo: 'Crédito prendario: empeñar joyas', corto: 'Cuánto te dan y cuánto pagas.',
    desc: 'Calcula cuánto te prestarían por una joya de oro en una caja o casa de empeño en Perú y cuánto cuesta recuperarla.',
    fuentes: [F_TASA], ayuda: 'El valor depende del peso, la pureza y el precio del oro ese día: escribe el precio por gramo de oro puro que te indiquen. Las cajas prestan una parte de la tasación. Si no pagas ni renuevas, rematan la joya; si sobra dinero del remate, te corresponde.',
    campos: [num('g', 'Peso', 10, 'gramos'), op('k', 'Pureza', '18', [['24', '24 quilates'], ['18', '18 quilates'], ['14', '14 quilates'], ['10', '10 quilates']]), din('o', 'Precio del gramo de oro puro', 300, 'Ejemplo: cambia todos los días.'), pct('p', 'Parte que te prestan', 70), pct('i', 'Interés al mes', 5), num('m', 'Meses', 3, 'meses')],
    calcular(v) { if (!(v.g > 0 && v.o > 0)) return error('Completa peso y precio.'); const t = v.g * v.k / 24 * v.o, p = t * Math.min(100, pos(v.p)) / 100, i = p * pos(v.i) / 100 * entero(v.m), a = alAnio(pos(v.i) / 100); return salida('Te prestan cerca de', p, [['Valor del oro de tu joya', t], ['Intereses', i], ['Para recuperarla pagas', p + i], ['Tasa al año', a, 'pct']], [`Recibes <strong>${$f(p)}</strong> y pagas ${$f(p + i)} en ${entero(v.m)} meses.`, a > D.tasaMax.s ? 'Ojo: esa tasa pasa el máximo legal para las entidades financieras.' : '']); },
    claves: [/empen|prendario|joya/], desdeTexto: h => ({ g: primero(h) })
  });

  /* ---------- Dólar: cotización escrita a mano ---------- */
  const cot = (nota) => num('t', 'Tipo de cambio', D.dolar, 'soles por dólar', nota || 'Escribe el de tu banco o casa de cambio.');
  G({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 9, titulo: 'Conversor de dólares a soles', corto: 'Con el tipo de cambio que te ofrecen.',
    desc: 'Convierte dólares a soles o soles a dólares con el tipo de cambio de tu banco o casa de cambio.',
    fuentes: [F_DOL], ayuda: `El 29 de diciembre de 2026 el dólar estaba cerca de ${$f(D.dolar)}. Cambia todo el día, así que escribe el precio que te ofrecen. Si vendes dólares, usa el precio de compra de la casa de cambio; si compras, el de venta.`,
    campos: [num('m', 'Cantidad', 500), op('d', 'Convertir', 'us', [['us', 'De dólares a soles'], ['su', 'De soles a dólares']]), cot()],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completa cantidad y tipo de cambio.'); return v.d === 'us' ? salida('Recibes', v.m * v.t, [['Con 2 céntimos más por dólar', v.m * (v.t + 0.02)]], `${usd(v.m)} son <strong>${$f(v.m * v.t)}</strong>.`) : salida('Recibes', v.m / v.t, [['Con 2 céntimos menos por dólar', v.m / Math.max(0.01, v.t - 0.02), 'usd']], `${$f(v.m)} son <strong>${usd(v.m / v.t)}</strong>.`, { f: 'usd' }); },
    claves: [/dolar(es)?|tipo de cambio/], desdeTexto: h => ({ m: primero(h), d: /soles a dolar|a dolares|en dolares/.test(h.texto) ? 'su' : 'us' })
  });
  G({
    id: 'sueldo-en-dolares', cat: 'dolar', prioridad: 11, titulo: 'Tu sueldo en dólares', corto: 'Bruto, neto y por hora.',
    desc: 'Pasa tu sueldo en soles a dólares, o un pago en dólares a soles, y mira el neto y el valor por hora.',
    fuentes: [F_DOL, F.quinta], ayuda: 'El neto descuenta pensión y quinta categoría como en la calculadora de sueldo neto. La hora se calcula sobre 240 horas al mes, la jornada de 48 horas semanales.',
    campos: [din('sal', 'Sueldo mensual bruto', 3500), cot(), sis()],
    calcular(v) { if (!(v.sal > 0 && v.t > 0)) return error('Completa sueldo y tipo de cambio.'); const x = neto(v.sal, v.sis).neto; return salida('Sueldo bruto en dólares', v.sal / v.t, [['Neto en dólares', x / v.t, 'usd'], ['Neto en soles', x], ['Por hora, bruto', v.sal / 240 / v.t, 'usd'], ['Al año, con gratificaciones', v.sal * 14 / v.t, 'usd']], `${$f(v.sal)} equivalen a <strong>${usd(v.sal / v.t)}</strong> brutos.`, { f: 'usd' }); },
    claves: [/sueldo en dolares/], desdeTexto: h => ({ sal: primero(h) })
  });
  G({
    id: 'dolares-o-soles', cat: 'dolar', prioridad: 10, titulo: '¿Ahorrar en dólares o en soles?', corto: 'Cuánto tiene que subir el dólar para ganar.',
    desc: 'Compara un ahorro en soles con uno en dólares en Perú y mira a cuánto tiene que llegar el dólar para que convenga.',
    fuentes: [F_PF, F_DOL], ayuda: 'Compara los dos plazos fijos. El dólar de empate es el tipo de cambio que iguala los dos ahorros: si crees que subirá más, convienen los dólares. Nadie sabe el tipo de cambio futuro, y cada cambio de moneda te cuesta una parte. Si vas a gastar en soles, ahorrar en soles evita ese riesgo.',
    campos: [din('m', 'Ahorro', 10000), pct('s', 'Tasa en soles al año', 7), pct('u', 'Tasa en dólares al año', 3), cot(), num('f', 'Dólar que esperas al final', 3.55, 'soles'), num('k', 'Meses', 12, 'meses')],
    calcular(v) { if (!(v.m > 0 && v.t > 0 && v.k > 0)) return error('Completa los datos.'); const y = v.k / 12, a = v.m * Math.pow(1 + pos(v.s) / 100, y), us = v.m / v.t * Math.pow(1 + pos(v.u) / 100, y), b = us * pos(v.f); return salida('Dólar de empate', a / us, [['En soles tendrías', a], ['En dólares tendrías', us, 'usd'], ['Esos dólares, en soles', b], [a > b ? 'Ganan los soles por' : 'Ganan los dólares por', Math.abs(a - b)]], `Los dólares convienen solo si el tipo de cambio pasa de <strong>${$f(a / us)}</strong> en ${n(v.k)} meses.`); },
    claves: [/(ahorrar|invertir|conviene).*(dolar|soles)/], desdeTexto: h => ({ m: primero(h) })
  });
  G({
    id: 'diferencia-tipo-de-cambio', cat: 'dolar', prioridad: 12, titulo: 'Cuánto pierdes al cambiar dólares', corto: 'Banco contra casa de cambio.',
    desc: 'Compara el tipo de cambio de tu banco con el de una casa de cambio digital y mira cuánto dinero dejas en el camino.',
    fuentes: [F_DOL], ayuda: 'La diferencia entre el precio de compra y el de venta es lo que gana quien te cambia. Las casas de cambio digitales suelen tener menos diferencia que los bancos. Usa solo las registradas en la SBS.',
    campos: [num('m', 'Dólares', 1000, 'US$'), num('a', 'Precio del banco', 3.42, 'soles'), num('b', 'Precio de la otra opción', 3.49, 'soles'), op('o', 'Tú', 'v', [['v', 'Vendes dólares'], ['c', 'Compras dólares']])],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completa los datos.'); const d = (v.o === 'v' ? v.b - v.a : v.a - v.b) * v.m; return salida(d >= 0 ? 'Ganas con la otra opción' : 'Ganas con el banco', Math.abs(d), [['Con el banco', v.m * v.a], ['Con la otra opción', v.m * v.b], ['Diferencia', Math.abs(d) / (v.m * v.a) * 100, 'pct']], d ? `Por cambiar ${usd(v.m)} hay <strong>${$f(Math.abs(d))}</strong> de diferencia.` : 'Las dos opciones dan lo mismo.'); },
    claves: [/casa de cambio|cambiar dolares|spread/], desdeTexto: h => ({ m: primero(h) })
  });
})();
