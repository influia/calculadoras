/* Puerto Rico: préstamos, hipotecas, tarjetas y ahorro */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, cheque, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d));
  const TASAS = `Promedios publicados en noviembre de 2026: carros ${n(D.auto)}%, personales ${n(D.personal)}%. La tuya depende de tu crédito, así que compara bancos y cooperativas.`;
  const PLAZOS = [['15', '15 años'], ['20', '20 años'], ['30', '30 años']];

  T({
    id: 'hipoteca', prioridad: 13, titulo: 'Calculadora de hipoteca en Puerto Rico', tituloCorto: 'Hipoteca', corto: 'Pago mensual con seguro y CRIM.',
    desc: 'Calcula el pago mensual de tu hipoteca con seguros y CRIM incluidos, y cuánto pagas de intereses.',
    fuentes: [F.rates, F.crimGuia], ayuda: `La tasa inicial de ${D.hipoteca}% es una referencia de fines de 2026 para 30 años: pide cotizaciones, porque cambia cada semana. El banco suma al pago el seguro contra huracán y terremoto y el CRIM. Si das menos de 20% de pronto, suele pedir además seguro hipotecario.`,
    campos: [din('p', 'Precio de la casa', 180000), pct('e', 'Pronto', 10), pct('t', 'Interés por año', D.hipoteca), op('y', 'Plazo', '30', PLAZOS), din('s', 'Seguros de la casa por mes', 95), din('c', 'CRIM por mes', 25)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const k = v.y * 12, e = v.p * pos(v.e) / 100, m = v.p - e; if (m <= 0) return error('El pronto tiene que ser menor que el precio.'); const c = pago(m, mensual(v.t), k), ex = pos(v.s) + pos(v.c); return salida('Pago por mes', c + ex, [['Principal e intereses', c], ['Seguros y CRIM', ex], ['Pronto', e], ['Préstamo', m], ['Intereses en todo el plazo', c * k - m], ['Ingreso recomendado por mes', (c + ex) / 0.31]], [`Pagarías <strong>${$f(c + ex)}</strong> por mes.`, pos(v.e) < 20 ? 'Con menos de 20% de pronto, suma el seguro hipotecario.' : ''], { barra: [['Préstamo', m, COR.a], ['Intereses', c * k - m, COR.b], ['Pronto', e, COR.c]] }); },
    claves: [/hipoteca|prestamo.*casa|comprar.*casa/], desdeTexto: h => ({ p: h.montos.find(x => x > 20000), t: h.pct, y: h.anios && ['15', '20', '30'].includes(String(h.anios)) ? String(h.anios) : null })
  });

  T({
    id: 'hipoteca-fha', prioridad: 15, titulo: 'Préstamo FHA: pago con 3.5% de pronto', tituloCorto: 'Préstamo FHA', corto: 'Con el seguro que cobra FHA.',
    desc: 'Calcula el pago mensual de una hipoteca FHA con el seguro inicial y el anual.',
    fuentes: [F.fha], ayuda: 'Con 580 puntos de crédito o más se puede dar 3.5% de pronto. FHA cobra 1.75% al empezar, que casi siempre se suma al préstamo, y cerca de 0.55% por año repartido en los pagos.',
    campos: [din('p', 'Precio de la casa', 170000), pct('e', 'Pronto', 3.5), pct('t', 'Interés por año', D.hipoteca), din('s', 'Seguros y CRIM por mes', 115)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); if (v.e < 3.5) return error('El mínimo de FHA es 3.5%.'); const m = v.p * (1 - v.e / 100), u = m * 0.0175, c = pago(m + u, mensual(v.t), 360), a = m * 0.0055 / 12; return salida('Pago por mes', c + a + pos(v.s), [['Pronto', v.p - m], ['Préstamo con el seguro inicial', m + u], ['Principal e intereses', c], ['Seguro FHA por mes', a], ['Seguros y CRIM', pos(v.s)], ['Seguro inicial que se suma', u]], `Entras con <strong>${$f(v.p - m)}</strong> de pronto, más los gastos de cierre.`); },
    claves: [/\bfha\b|poco pronto/], desdeTexto: h => ({ p: h.montos.find(x => x > 20000) })
  });

  T({
    id: 'cuanto-puedo-pagar', prioridad: 14, titulo: 'Qué casa puedo comprar con mi sueldo', tituloCorto: '¿Qué casa puedo pagar?', corto: 'El precio que te aprobaría un banco.',
    desc: 'Calcula el precio de casa que puedes pagar según tu sueldo, tus deudas y el pronto que tienes.',
    fuentes: [F.fha, F.rates], ayuda: 'Los bancos miran que el pago de la casa no pase de 31% de tu ingreso bruto y que todas tus deudas juntas no pasen de 43%. Usamos el menor de los dos.',
    campos: [din('s', 'Ingreso bruto del hogar por mes', 4000), din('d', 'Pagos de deudas por mes', 350, 'Carro, tarjetas y préstamos.'), din('e', 'Tienes para el pronto', 12000), pct('t', 'Interés por año', D.hipoteca), din('x', 'Seguros y CRIM por mes', 115)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu ingreso.'); const a = v.s * 0.31, b = v.s * 0.43 - pos(v.d), q = pos(Math.min(a, b) - pos(v.x)), i = mensual(v.t), m = i ? q * (1 - Math.pow(1 + i, -360)) / i : q * 360; if (!m) return error('Con esas deudas no queda margen para una hipoteca. Baja primero los pagos.'); return salida('Casa de hasta', m + pos(v.e), [['Préstamo', m], ['Pago por mes, con seguros', q + pos(v.x)], ['Límite por la casa (31%)', a], ['Límite por todas las deudas (43%)', pos(b)]], [`Podrías comprar una casa de cerca de <strong>${$f(m + pos(v.e))}</strong>.`, b < a ? 'Lo que te limita son las deudas: pagar una sube lo que te prestan.' : '']); },
    claves: [/que casa|cuanta casa|me prestan|puedo (comprar|pagar)/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'juntar-el-pronto', prioridad: 17, titulo: 'Cuánto tardas en juntar el pronto', tituloCorto: 'Juntar el pronto', corto: 'Con los gastos de cierre incluidos.',
    desc: 'Calcula en cuántos meses juntas el pronto y los gastos de cierre de una casa.',
    fuentes: [F.fha], ayuda: 'Además del pronto hacen falta los gastos de cierre, que suelen ir de 2% a 5% del precio. El vendedor a veces paga una parte: se negocia en la opción.',
    campos: [din('p', 'Precio de la casa', 170000), pct('e', 'Pronto', 3.5), pct('g', 'Gastos de cierre', 3), din('m', 'Ya tienes', 2000), din('a', 'Puedes guardar por mes', 350), pct('r', 'Interés de la cuenta', 2)],
    calcular(v) { if (!(v.p > 0 && v.a > 0)) return error('Completa el precio y el ahorro.'); const x = v.p * (pos(v.e) + pos(v.g)) / 100; let s = pos(v.m), k = 0; while (s < x && k < 600) { s = s * (1 + mensual(v.r)) + v.a; k++; } return salida('Lo juntas en', k, [['Necesitas', x], ['De eso, pronto', v.p * pos(v.e) / 100], ['Gastos de cierre', v.p * pos(v.g) / 100], ['Guardando $100 más por mes', Math.ceil(pos(x - pos(v.m)) / (v.a + 100)), 'num', 'meses']], `Necesitas <strong>${$f(x)}</strong>: ${n(k / 12, 1)} años guardando ${$f(v.a)} por mes.`, { f: 'num', u: 'meses' }); },
    claves: [/juntar.*pronto|ahorrar.*casa/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });

  T({
    id: 'refinanciar', prioridad: 16, titulo: '¿Conviene refinanciar la hipoteca?', tituloCorto: 'Refinanciar', corto: 'Cuándo recuperas los gastos.',
    desc: 'Compara tu hipoteca actual con una nueva y mira en cuántos meses recuperas los gastos de cierre.',
    fuentes: [F.rates, { t: 'PuertoRicoGuías: refinanciar en Puerto Rico', url: 'https://puertoricoguias.com/refinanciar-hipoteca-en-puerto-rico/' }], ayuda: 'Refinanciar conviene si piensas quedarte en la casa más tiempo del que tardas en recuperar los gastos. Volver a 30 años baja el pago, pero puede subir el total de intereses.',
    campos: [din('m', 'Saldo que debes', 140000), pct('t', 'Tu interés actual', 8), num('y', 'Años que faltan', 26, 'años'), pct('q', 'Interés nuevo', 7), num('z', 'Años de la hipoteca nueva', 26, 'años'), din('g', 'Gastos de cierre', 4500)],
    calcular(v) { if (!(v.m > 0 && v.y > 0 && v.z > 0)) return error('Completa el saldo y los años.'); const a = pago(v.m, mensual(v.t), v.y * 12), b = pago(v.m, mensual(v.q), v.z * 12), d = a - b, tot = a * v.y * 12 - b * v.z * 12 - pos(v.g); return salida(d > 0 ? 'Bajas el pago en' : 'El pago sube', Math.abs(d), [['Pago actual', a], ['Pago nuevo', b], d > 0 && ['Recuperas los gastos en', Math.ceil(pos(v.g) / d), 'num', 'meses'], [tot >= 0 ? 'Ahorro en todo el plazo' : 'Pagas de más en todo el plazo', Math.abs(tot)]], d > 0 ? (tot > 0 ? `Si te quedas más de <strong>${Math.ceil(pos(v.g) / d)} meses</strong> en la casa, conviene.` : 'Baja el pago, pero por el plazo terminas pagando más en total.') : 'Con ese interés no baja el pago.'); },
    claves: [/refinanci/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'pago-extra-hipoteca', prioridad: 17, titulo: 'Pagar extra a la hipoteca o a un préstamo', tituloCorto: 'Pago extra', corto: 'Años e intereses que te ahorras.',
    desc: 'Mira cuánto antes terminas y cuánto interés te ahorras si pagas un poco más cada mes.',
    fuentes: [F.rates], ayuda: 'El pago extra tiene que ir a principal: dilo por escrito o márcalo en la aplicación del banco. Si tienes tarjetas con interés alto, paga esas primero.',
    campos: [din('m', 'Saldo que debes', 140000), pct('t', 'Interés por año', 7), num('y', 'Años que faltan', 27, 'años'), din('x', 'Pago extra por mes', 100)],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el saldo y los años.'); const i = mensual(v.t), k = entero(v.y * 12), c = pago(v.m, i, k), q = c + pos(v.x), r = i ? Math.ceil(-Math.log(1 - v.m * i / q) / Math.log(1 + i)) : Math.ceil(v.m / q), it = c * k - v.m; let s = v.m, t = 0; while (s > 0.01) { const z = s * i; t += z; s = s + z - Math.min(q, s + z); } return salida('Te ahorras en intereses', it - t, [['Pago actual', c], ['Terminas antes', k - r, 'num', 'meses'], ['Intereses sin pago extra', it], ['Intereses con pago extra', t]], `Con ${$f(pos(v.x))} más por mes terminas <strong>${n((k - r) / 12, 1)} años</strong> antes.`); },
    claves: [/pago extra|pagar (mas|extra)|adelantar/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  T({
    id: 'prestamo-personal', prioridad: 11, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Pago por mes e intereses.',
    desc: 'Calcula el pago mensual de un préstamo personal en un banco o cooperativa y cuánto pagas de intereses.',
    fuentes: [F.rates], ayuda: TASAS,
    campos: [din('m', 'Cantidad', 8000), pct('t', 'Interés por año', 10), num('k', 'Meses', 48, 'meses'), din('g', 'Gastos de cierre del préstamo', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa la cantidad y los meses.'); const c = pago(v.m, mensual(v.t), k), g = pos(v.g); if (g >= v.m) return error('Revisa los gastos.'); return salida('Pago por mes', c, [['Total a pagar', c * k], ['Intereses', c * k - v.m], g && ['Recibes en la mano', v.m - g], g && ['Costo real por año (APR)', tasaDe(v.m - g, c, k) * 1200, 'pct'], ['Un año menos de plazo, al mes', k > 12 ? pago(v.m, mensual(v.t), k - 12) : c]], `Por cada $100 que pides devuelves <strong>${$f(c * k / v.m * 100)}</strong>.`, { barra: [['Préstamo', v.m, COR.a], ['Intereses', c * k - v.m, COR.b]] }); },
    claves: [/prestamo|cooperativa/], desdeTexto: h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : null), t: h.pct })
  });

  T({
    id: 'prestamo-de-auto', prioridad: 13, titulo: 'Préstamo de auto: pago por mes', tituloCorto: 'Préstamo de auto', corto: 'Con pronto, seguro y plazo.',
    desc: 'Calcula el pago mensual de un carro o guagua con pronto y seguro, y cuánto pagas en total.',
    fuentes: [F.rates], ayuda: `${TASAS} Mientras debes el carro, el banco pide seguro completo. Alargar a 84 meses baja el pago, pero puedes terminar debiendo más de lo que vale el carro.`,
    campos: [din('p', 'Precio del carro', 24000), din('e', 'Pronto o trade-in', 3000), pct('t', 'Interés por año', 6.95), op('k', 'Plazo', '72', [['36', '36 meses'], ['48', '48 meses'], ['60', '60 meses'], ['72', '72 meses'], ['84', '84 meses']]), din('s', 'Seguro por mes', 90)],
    calcular(v) { const m = v.p - pos(v.e), k = +v.k; if (!(m > 0)) return error('El pronto tiene que ser menor que el precio.'); const c = pago(m, mensual(v.t), k); return salida('Pagas por mes', c + pos(v.s), [['Pago del préstamo', c], ['Seguro', pos(v.s)], ['Intereses', c * k - m], ['Carro, con intereses', v.p + c * k - m], ['A 60 meses pagarías', pago(m, mensual(v.t), 60)]], `Pagas <strong>${$f(c + pos(v.s))}</strong> por mes durante ${k / 12} años.`, { barra: [['Pronto', pos(v.e), COR.c], ['Préstamo', m, COR.a], ['Intereses', c * k - m, COR.b]] }); },
    claves: [/(prestamo|pago|financi|comprar).*(carro|auto|guagua|vehiculo)/], desdeTexto: h => ({ p: primero(h), k: ['36', '48', '60', '72', '84'].includes(String(h.meses)) ? String(h.meses) : null })
  });

  T({
    id: 'tasa-de-un-prestamo', prioridad: 16, titulo: 'Qué interés te cobran de verdad', tituloCorto: 'Interés real', corto: 'También en mueblerías y prestamistas.',
    desc: 'Pon lo que recibiste y lo que pagas por mes y mira el interés anual que esconden los pagos.',
    fuentes: [F.rates], ayuda: `Sirve para préstamos, mueblerías y ofertas de "pagos cómodos". ${TASAS}`,
    campos: [din('m', 'Dinero recibido o precio en efectivo', 1200), din('c', 'Pago por mes', 85), num('k', 'Cantidad de pagos', 24, 'pagos')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Los pagos suman menos que lo que recibiste.'); const i = tasaDe(v.m, v.c, k); return salida('Interés por año', i * 1200, [['Por mes', i * 100, 'pct'], ['Total que pagas', v.c * k], ['Pagas de más', v.c * k - v.m], [`Lo mismo al ${n(D.personal)}%, por mes`, pago(v.m, mensual(D.personal), k)]], `Te cobran <strong>${n(i * 1200, 1)}%</strong> por año.`, { f: 'pct' }); },
    claves: [/interes.*(cobran|real)|muebleria|prestamista|\bapr\b/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 13, titulo: 'Cuánto tardas en pagar la tarjeta de crédito', tituloCorto: 'Tarjeta de crédito', corto: 'Meses e intereses con tu pago.',
    desc: 'Calcula en cuántos meses terminas de pagar la tarjeta y cuánto se va en intereses.',
    fuentes: [F.rates], ayuda: `El 22% es un ejemplo: busca el tuyo en el estado de cuenta. En cooperativas hay tarjetas mucho más baratas (promedio de ${n(D.tarjeta)}% en noviembre de 2026). La cuenta supone que no sigues comprando con ella.`,
    campos: [din('m', 'Deuda', 4500), din('c', 'Pagas por mes', 150), pct('t', 'Interés por año', 22)],
    calcular(v) { if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const f = (c, t) => { let s = v.m, k = 0, x = 0; const i = mensual(t); while (s > 0.01 && k < 1200) { const q = s * i; if (c <= q) return null; x += q; s = s + q - c; k++; } return { k, x }; }, r = f(v.c, v.t); if (!r) return error(`Con ese pago no cubres los intereses del mes (${$f(v.m * mensual(v.t))}): la deuda crece.`); const z = f(v.c + 50, v.t), w = f(v.c, D.tarjeta); return salida('Terminas de pagar en', r.k, [['Intereses', r.x], ['Total que pagas', v.m + r.x], ['Pagando $50 más por mes', z.k, 'num', 'meses'], ['Te ahorrarías', r.x - z.x], v.t > D.tarjeta && [`Con una tarjeta al ${n(D.tarjeta)}% ahorras`, r.x - w.x]], `Tardas <strong>${r.k} meses</strong> y pagas ${$f(r.x)} de intereses.`, { f: 'num', u: 'meses' }); },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], t: h.pct })
  });

  T({
    id: 'consolidar-deudas', prioridad: 16, titulo: 'Consolidar deudas en un solo préstamo', tituloCorto: 'Consolidar deudas', corto: 'Si te conviene o solo parece.',
    desc: 'Compara seguir pagando tus tarjetas con pasar todo a un préstamo personal.',
    fuentes: [F.rates], ayuda: `${TASAS} Consolidar sirve si baja el interés y si dejas de usar las tarjetas. Si alargas mucho el plazo, el pago baja pero el total sube.`,
    campos: [din('m', 'Deuda total', 9000), pct('t', 'Interés promedio que pagas', 21), din('c', 'Pagas hoy por mes', 320), pct('q', 'Interés del préstamo nuevo', 10), num('k', 'Meses del préstamo nuevo', 36, 'meses')],
    calcular(v) { const k = entero(v.k), i = mensual(v.t); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c <= v.m * i) return error('Con lo que pagas hoy no cubres los intereses: la deuda crece. Busca ayuda cuanto antes.'); const a = i ? -Math.log(1 - v.m * i / v.c) / Math.log(1 + i) : v.m / v.c, c = pago(v.m, mensual(v.q), k), d = a * v.c - c * k; return salida(d >= 0 ? 'Ahorras en total' : 'Pagas de más', Math.abs(d), [['Pago nuevo por mes', c], ['Pago de hoy', v.c], ['Terminas hoy en', a, 'num', 'meses'], ['Total de seguir igual', a * v.c], ['Total del préstamo nuevo', c * k]], d >= 0 ? `Consolidar te ahorra <strong>${$f(d)}</strong>.` : 'El pago puede bajar, pero en total pagas más.'); },
    claves: [/consolid|juntar deudas/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'certificado-de-deposito', prioridad: 14, titulo: 'Certificado de depósito: cuánto ganas', tituloCorto: 'Certificado de depósito', corto: 'Con la contribución ya restada.',
    desc: 'Calcula cuánto gana tu dinero en un certificado de depósito o cuenta de ahorro en Puerto Rico.',
    fuentes: [F.ingresos, { t: 'FDIC: seguro de depósitos', url: 'https://www.fdic.gov/resources/deposit-insurance/' }], ayuda: 'Pon la tasa que te ofrecen: cambia entre bancos y cooperativas. Restamos la tasa fija de 10% sobre los intereses. Los bancos están asegurados por FDIC y las cooperativas locales por COSSEC, hasta $250,000 por persona.',
    campos: [din('m', 'Depósito', 10000), pct('t', 'Interés por año (APY)', 3.75), num('k', 'Meses', 12, 'meses')],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completa el depósito y los meses.'); const g = v.m * (Math.pow(1 + pos(v.t) / 100, v.k / 12) - 1), x = g * 0.1, r = v.m * (Math.pow(1 + D.inflacion / 100, v.k / 12) - 1); return salida('Ganas, después de contribución', g - x, [['Interés', g], ['Contribución de 10%', x], ['Tendrás', v.m + g - x], ['La inflación se lleva', r]], [g - x >= r ? 'Le gana a la inflación.' : `Con una inflación de ${n(D.inflacion)}%, tu dinero compra un poco menos que hoy.`, v.m > 250000 ? 'Pasas del límite del seguro: reparte el dinero en más de una institución.' : '']); },
    claves: [/certificado|deposito a plazo|cuenta de ahorro/], desdeTexto: h => ({ m: primero(h), t: h.pct, k: h.meses })
  });

  T({
    id: 'ahorro-para-estudios', prioridad: 16, titulo: 'Ahorro para la universidad de tu hijo', tituloCorto: 'Ahorro para estudios', corto: 'Con la deducción de la planilla.',
    desc: 'Calcula cuánto juntas para los estudios de tu hijo y cuánto baja tu contribución.',
    fuentes: [F.deducciones, F.planilla], ayuda: 'Las aportaciones a una cuenta de aportación educativa se deducen hasta $1,000 por beneficiario al año. Con más de $1,000 el ahorro sirve igual, pero solo esa parte baja la contribución.',
    campos: [din('a', 'Guardas por año', 1000), num('y', 'Años hasta la universidad', 12, 'años'), pct('r', 'Rendimiento por año', 4), op('t', 'Tu tramo contributivo', '14', [['0', 'No pago contribución'], ['7', '7%'], ['14', '14%'], ['25', '25%'], ['33', '33%']])],
    calcular(v) { if (!(v.a > 0 && v.y > 0)) return error('Completa el ahorro y los años.'); const r = pos(v.r) / 100, f = r ? v.a * (Math.pow(1 + r, v.y) - 1) / r : v.a * v.y, d = Math.min(1000, v.a) * v.t / 100 * 0.92; return salida('Juntas', f, [['Pusiste', v.a * v.y], ['Rendimiento', f - v.a * v.y], ['Ahorro en la planilla por año', d], ['Ahorro en todos los años', d * v.y]], `Para cuando empiece la universidad tendría <strong>${$f(f)}</strong>.`); },
    claves: [/universidad|estudios|cuenta educativa/], desdeTexto: h => ({ a: primero(h), y: h.anios })
  });

  T({
    id: 'inflacion', prioridad: 15, titulo: 'Cuánto subió la vida en Puerto Rico', tituloCorto: 'Inflación', corto: `${n(D.inflacion)}% en el último año.`,
    desc: 'Mira cuánto necesitas hoy para comprar lo mismo que hace un año, y cuánto perdió tu dinero.',
    fuentes: [F.inflacion], ayuda: `En noviembre de 2026 los precios estaban ${n(D.inflacion)}% más altos que un año antes. Lo que más subió fue la gasolina. Puedes cambiar el porcentaje y los años.`,
    campos: [din('m', 'Dinero', 1000), pct('i', 'Inflación por año', D.inflacion), num('y', 'Años', 1, 'años')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const f = Math.pow(1 + pos(v.i) / 100, pos(v.y)); return salida('Necesitas para comprar lo mismo', v.m * f, [['Subieron los precios', (f - 1) * 100, 'pct'], ['Lo guardado sin interés compra como', v.m / f]], `${$f(v.m)} guardados compran hoy lo que antes compraban <strong>${$f(v.m / f)}</strong>.`); },
    claves: [/inflacion|subio la vida|costo de vida/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'presupuesto', prioridad: 17, titulo: 'Presupuesto del mes con tu sueldo neto', tituloCorto: 'Presupuesto', corto: 'Cuánto para casa, carro y ahorro.',
    desc: 'Reparte tu sueldo neto entre casa, carro, comida, gustos y ahorro, y mira si la renta es muy alta.',
    fuentes: [F.neto], ayuda: 'Es una guía: 50% para lo necesario, 30% para lo que quieres y 20% para ahorrar o pagar deudas. En la isla el carro y la luz pesan mucho, así que puede que lo necesario se te vaya a 60%.',
    campos: [din('s', 'Sueldo neto por mes', 2200), din('r', 'Renta o hipoteca', 700), din('c', 'Carro, gasolina y seguro', 420), din('l', 'Luz, agua, teléfono e internet', 260), din('o', 'Compra', 320)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo neto.'); const g = pos(v.r) + pos(v.c) + pos(v.l) + pos(v.o), q = v.s - g; return salida('Te queda después de lo necesario', q, [['Lo necesario', g], ['Parte de tu sueldo', g / v.s * 100, 'pct'], ['Casa, sobre tu sueldo', pos(v.r) / v.s * 100, 'pct'], ['Meta de ahorro (20%)', v.s * 0.2], ['Quedaría para gustos', pos(q - v.s * 0.2)]], q <= 0 ? 'Lo necesario ya supera tu sueldo. Empieza por el gasto más grande.' : g / v.s > 0.6 ? `Lo necesario se lleva <strong>${n(g / v.s * 100, 0)}%</strong> de tu sueldo: queda poco margen para un imprevisto.` : `Vas bien: lo necesario es <strong>${n(g / v.s * 100, 0)}%</strong> de tu sueldo.`, { barra: [['Casa', pos(v.r), COR.a], ['Carro', pos(v.c), COR.b], ['Facturas', pos(v.l), COR.c], ['Compra', pos(v.o), COR.d], ['Te queda', pos(q), COR.e]] }); },
    claves: [/presupuesto|repartir.*sueldo/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'fondo-huracan', prioridad: 16, titulo: 'Fondo de emergencia para huracanes y apagones', tituloCorto: 'Fondo de emergencia', corto: 'Cuánto tener listo antes de junio.',
    desc: 'Calcula cuánto efectivo y ahorro necesita tu familia para una emergencia en la temporada de huracanes.',
    fuentes: [{ t: 'Ready.gov: preparación para huracanes', url: 'https://www.ready.gov/es/huracanes' }], ayuda: 'La temporada va del 1 de junio al 30 de noviembre. Después de un huracán puede no haber luz, ATH ni gasolina por días. La cuenta tiene dos partes: efectivo en casa para las primeras dos semanas y un ahorro para los meses sin ingreso.',
    campos: [num('p', 'Personas en tu casa', 3), din('g', 'Gastos necesarios por mes', 1700), num('m', 'Meses de ahorro', 3, 'meses'), din('a', 'Ya tienes ahorrado', 800), num('f', 'Meses para juntarlo', 12, 'meses')],
    calcular(v) { const p = entero(v.p); if (!p || !(v.g > 0 && v.f > 0)) return error('Completa las personas, los gastos y los meses.'); const e = v.g / 30 * 14, t = v.g * pos(v.m), x = pos(t - pos(v.a)); return salida('Meta de ahorro', t, [['De eso, efectivo en casa', e], ['Agua para 14 días', p * 14, 'num', 'galones'], ['Te falta', x], ['Guarda por mes', x / v.f]], `Guarda <strong>${$f(x / v.f)}</strong> por mes y ten ${$f(e)} en efectivo, en billetes chicos.`); },
    claves: [/huracan|emergencia|apagon/], desdeTexto: h => ({ g: primero(h) })
  });
})();
