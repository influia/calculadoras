/* Costa Rica: dólar, préstamos, tarjetas y ahorro */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, neto, pago, error, salida, R, din, pct, num, op, siNo, sal, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d)), us = x => C.fmt(x, 'usd', 'cr');
  const F_CDP = { t: 'Banco Central: tasas de interés', url: 'https://www.bccr.fi.cr/' };
  const tc = (v = D.venta) => num('tc', 'Precio del dólar', v, 'colones', 'Escribí el de tu banco.');
  const NOTA = `El valor que aparece es la referencia del Banco Central del 30 de diciembre de 2026 (compra ${$f(D.compra)}, venta ${$f(D.venta)}). Cambia todos los días: escribí el de tu banco.`;
  /* Meses para saldar una deuda con pago fijo */
  const saldar = (m, i, c) => { let s = m, k = 0, int = 0; while (s > 0.5 && k < 1200) { const x = s * i; if (c <= x) return null; int += x; s = s + x - Math.min(c, s + x); k++; } return { k, int }; };
  const tasaDe = (m, c, k) => { let a = 0, b = 1; for (let j = 0; j < 80; j++) { const x = (a + b) / 2; if (pago(m, x, k) < c) a = x; else b = x; } return b; };
  const anos = k => { const y = Math.floor(k / 12), m = k % 12; return [y && `${y} año${y > 1 ? 's' : ''}`, (m || !y) && `${m} mes${m === 1 ? '' : 'es'}`].filter(Boolean).join(' y '); };

  T({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 6, titulo: 'Dólares a colones', corto: 'Convertí con el precio de tu banco.',
    desc: 'Convertí dólares a colones o colones a dólares con el precio de compra o venta de tu banco.',
    fuentes: [F.bccr], ayuda: `Si vendés dólares te pagan el precio de compra; si los comprás, pagás el de venta. ${NOTA}`, campos: [num('m', 'Monto', 100), op('q', '¿Qué querés hacer?', 'v', [['v', 'Pasar dólares a colones'], ['c', 'Pasar colones a dólares']]), tc(D.compra)],
    calcular(v) { if (!(v.m > 0 && v.tc > 0)) return error('Completá el monto y el precio.'); const a = v.q === 'v', x = a ? v.m * v.tc : v.m / v.tc; return salida(a ? 'En colones' : 'En dólares', a ? $f(x) : us(x), [['Precio usado', $f(v.tc), 'texto']], a ? `${us(v.m)} son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${us(x)}</strong>.`, { f: 'texto' }); },
    claves: [/dolar(?!.*(salario|gano))|tipo de cambio/], desdeTexto: h => ({ m: primero(h), q: /colones a dolar|comprar dolar/.test(h.texto) ? 'c' : 'v' })
  });
  T({
    id: 'salario-en-dolares', cat: 'dolar', prioridad: 20, titulo: 'Tu salario en dólares', corto: 'Cuántos dólares te quedan por mes.',
    desc: 'Pasá tu salario en colones a dólares, bruto y neto, para comparar ofertas.',
    fuentes: [F.bccr, F.renta], ayuda: `Usa el precio de venta, lo que pagarías por comprar esos dólares. ${NOTA}`, campos: [sal(900000), tc()],
    calcular(v) { if (!(v.sal > 0 && v.tc > 0)) return error('Completá el salario y el precio.'); const q = neto(v.sal).neto; return salida('Neto por mes', us(q / v.tc), [['Bruto', us(v.sal / v.tc), 'texto'], ['Neto del año, con aguinaldo', us((q * 12 + v.sal) / v.tc), 'texto']], `Tu neto de ${$f(q)} equivale a <strong>${us(q / v.tc)}</strong>.`, { f: 'texto' }); },
    claves: [/salario.*dolar|dolar.*salario/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'cambiar-dolares', cat: 'dolar', prioridad: 24, titulo: 'Dónde cambiar dólares', corto: 'La diferencia entre dos bancos.',
    desc: 'Compará el precio de dos bancos o casas de cambio y mirá cuánto ganás por elegir el mejor.',
    fuentes: [F.bccr], ayuda: 'Copiá los precios de cada entidad: cambian durante el día. En montos grandes podés pedir un precio preferencial.', campos: [num('m', 'Dólares', 1000, 'US$'), num('a', 'Precio del primer lugar', 440, 'colones'), num('b', 'Precio del segundo lugar', 445, 'colones')],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completá los tres datos.'); const d = Math.abs(v.a - v.b) * v.m; return salida('Diferencia', d, [['En el primer lugar', v.a * v.m], ['En el segundo lugar', v.b * v.m]], `Elegir bien te deja <strong>${$f(d)}</strong> de diferencia.`); },
    claves: [/(cambiar|vender) dolares|casa de cambio/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'prestamo-personal', prioridad: 10, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota, intereses y tope legal.',
    desc: 'Calculá la cuota de un préstamo en colones o dólares, los intereses y si la tasa está dentro del máximo legal.',
    fuentes: [F.usura], ayuda: `La tasa máxima del segundo semestre de 2026 era de ${n(D.usura.colones)}% en colones y ${n(D.usura.dolares)}% en dólares. El Banco Central publica una nueva cada enero y julio. La comisión y las pólizas encarecen el préstamo.`, campos: [din('m', 'Monto', 2000000), pct('t', 'Tasa anual', 22), num('k', 'Plazo', 60, 'meses'), pct('c', 'Comisión de apertura', 3), din('p', 'Pólizas por mes', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá monto y plazo.'); const q = pago(v.m, pos(v.t) / 1200, k), com = v.m * pos(v.c) / 100, tot = q * k + com + pos(v.p) * k, r = tasaDe(Math.max(1, v.m - com), q + pos(v.p), k) * 12 * 100; return salida('Cuota por mes', q + pos(v.p), [['Intereses', q * k - v.m], ['Comisión', com], ['Total que pagás', tot], ['Tasa con todos los costos', r, 'pct']], [`Pagás <strong>${$f(q + pos(v.p))}</strong> por mes.`, v.t > D.usura.colones ? 'Esa tasa supera el máximo legal para préstamos en colones de este tamaño.' : ''], { barra: [['Préstamo', v.m, COR.a], ['Costos', tot - v.m, COR.b]] }); },
    claves: [/prestamo(?!.*(casa|vivienda|carro))|credito personal/], desdeTexto: h => ({ m: primero(h), t: h.pct, k: h.meses })
  });
  T({
    id: 'tasa-maxima', prioridad: 17, titulo: 'Tasa máxima legal: ¿es usura?', tituloCorto: 'Tasa máxima legal', corto: 'Descubrí la tasa real de tu préstamo.',
    desc: 'Poné lo que te prestaron y lo que pagás por mes, y mirá si la tasa supera el máximo que permite la ley.',
    fuentes: [F.usura], ayuda: `Los máximos son los del segundo semestre de 2026. Para microcréditos (hasta 1,5 salarios base, ${$f(D.salarioBase * 1.5)}) el tope es mayor: ${n(D.usura.microColones)}% en colones y ${n(D.usura.microDolares)}% en dólares. Los del primer semestre de 2027 se publican en enero.`,
    campos: [din('m', 'Te entregaron', 500000), din('c', 'Pagás por mes', 32000), num('k', 'Cuotas', 24, 'cuotas'), op('d', 'Moneda del préstamo', 'c', [['c', 'Colones'], ['d', 'Dólares']], 'Si es en dólares, poné los montos pasados a colones.')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te dieron.'); const t = tasaDe(v.m, v.c, k) * 1200, mi = v.m <= D.salarioBase * 1.5, x = D.usura[v.d === 'c' ? (mi ? 'microColones' : 'colones') : (mi ? 'microDolares' : 'dolares')]; return salida('Tu tasa anual', t, [['Máximo legal', x, 'pct'], ['Total que devolvés', v.c * k], ['Tipo de crédito', mi ? 'Microcrédito' : 'General', 'texto']], t > x ? 'La tasa <strong>supera el máximo</strong>. Podés denunciarlo en el MEIC; la usura es delito.' : 'Está dentro del máximo legal, pero puede haber opciones más baratas.', { f: 'pct' }); },
    claves: [/usura|tasa maxima/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });
  T({
    id: 'prestamo-vivienda', prioridad: 9, titulo: 'Calculadora de préstamo para vivienda', tituloCorto: 'Préstamo para vivienda', corto: 'Cuota, prima e ingreso que piden.',
    desc: 'Calculá la cuota de un crédito hipotecario, la prima, los intereses y el salario que te van a pedir.',
    fuentes: [F_CDP], ayuda: 'La tasa es la que te ofrezca el banco: suele ser fija unos años y después variable. Las pólizas de incendio y de vida son obligatorias y van aparte.', campos: [din('p', 'Precio de la casa', 60000000), pct('i', 'Prima', 20), pct('t', 'Tasa anual', 8.5), num('y', 'Plazo', 25, 'años'), din('s', 'Pólizas por mes', 25000), pct('r', 'Parte del ingreso para la cuota', 35)],
    calcular(v) { const k = entero(v.y * 12), m = v.p * (1 - Math.min(100, pos(v.i)) / 100); if (!(m > 0 && k && v.r > 0)) return error('Completá precio, plazo y prima.'); const q = pago(m, pos(v.t) / 1200, k), c = q + pos(v.s); return salida('Cuota por mes', c, [['Préstamo', m], ['Prima', v.p - m], ['Intereses en todo el plazo', q * k - m], ['Ingreso neto que piden', c / (v.r / 100)]], `Pagarías <strong>${$f(c)}</strong> por mes durante ${n(v.y)} años.`, { barra: [['Préstamo', m, COR.a], ['Intereses', q * k - m, COR.b]] }); },
    claves: [/hipotec|(prestamo|credito).*(casa|vivienda)/], desdeTexto: h => ({ p: primero(h), y: h.anios, t: h.pct })
  });
  T({
    id: 'tasa-variable', prioridad: 21, titulo: 'Si sube la tasa de tu préstamo', corto: 'Tu cuota con otra Tasa Básica.',
    desc: 'Mirá cuánto cambia la cuota de un préstamo variable si la Tasa Básica Pasiva sube o baja.',
    fuentes: [F_CDP], ayuda: `Los créditos variables en colones suelen ser Tasa Básica Pasiva más un margen fijo. La Tasa Básica era de ${n(D.tbp)}% a fines de diciembre de 2026.`, campos: [din('m', 'Saldo del préstamo', 40000000), num('k', 'Meses que faltan', 240, 'meses'), num('b', 'Tasa Básica hoy', D.tbp, '%'), num('g', 'Margen del banco', 4.5, 'puntos'), num('s', 'Cambio que querés probar', 2, 'puntos')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá saldo y meses.'); const q = x => pago(v.m, Math.max(0, x) / 1200, k), t = pos(v.b) + pos(v.g), a = q(t), b = q(t + (v.s || 0)); return salida('Cuota nueva', b, [['Cuota de hoy', a], ['Diferencia por mes', b - a], ['Tasa de hoy', t, 'pct'], ['Tasa nueva', t + (v.s || 0), 'pct']], `Tu cuota ${b >= a ? 'subiría' : 'bajaría'} <strong>${$f(Math.abs(b - a))}</strong> por mes.`); },
    claves: [/tasa basica|\btbp\b|tasa variable/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'cuanto-me-prestan', prioridad: 13, titulo: 'Cuánto me prestan para una casa', corto: 'Según lo que gana tu hogar.',
    desc: 'Con el ingreso neto de tu hogar y tus deudas, calculá el préstamo máximo y el precio de casa que podés buscar.',
    fuentes: [F_CDP], ayuda: 'Los bancos aceptan que las cuotas ocupen cierta parte del ingreso neto. Probá con 30% y 40% para ver el rango.', campos: [din('g', 'Ingreso neto del hogar', 1200000), din('o', 'Otras cuotas por mes', 100000), pct('r', 'Parte del ingreso para cuotas', 35), pct('t', 'Tasa anual', 8.5), num('y', 'Plazo', 25, 'años'), pct('i', 'Prima', 20)],
    calcular(v) { const k = entero(v.y * 12), c = pos(v.g) * pos(v.r) / 100 - pos(v.o); if (!(c > 0 && k)) return error('Con esos ingresos y deudas no queda lugar para una cuota.'); const i = pos(v.t) / 1200, m = i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k, p = m / (1 - Math.min(95, pos(v.i)) / 100); return salida('Te prestarían hasta', m, [['Cuota máxima', c], ['Precio de casa', p], ['Prima que necesitás', p - m]], `Podés buscar casas de hasta <strong>${$f(p)}</strong>.`); },
    claves: [/cuanto me prestan/], desdeTexto: h => ({ g: primero(h) })
  });
  T({
    id: 'abonos-extraordinarios', prioridad: 19, titulo: 'Abonos extraordinarios a un préstamo', tituloCorto: 'Abonos extraordinarios', corto: 'Cuántos meses e intereses te ahorrás.',
    desc: 'Mirá cuánto te ahorrás si pagás un poco más cada mes o hacés un abono grande al principal.',
    fuentes: [F_CDP], ayuda: 'Supone que mantenés la cuota y acortás el plazo. Pedile al banco que aplique el abono al principal y preguntá si cobra por pago anticipado.', campos: [din('m', 'Saldo de hoy', 30000000), pct('t', 'Tasa anual', 9), num('k', 'Meses que faltan', 240, 'meses'), din('e', 'Extra por mes', 30000), din('u', 'Abono único hoy', 0)],
    calcular(v) { const k = entero(v.k), i = pos(v.t) / 1200; if (!(v.m > 0 && k)) return error('Completá saldo y meses.'); if (pos(v.u) >= v.m) return error('Con ese abono ya cancelás el préstamo.'); const c = pago(v.m, i, k), a = c * k - v.m, r = saldar(v.m - pos(v.u), i, c + pos(v.e)); return salida('Ahorrás en intereses', a - r.int, [['Cuota actual', c], ['Terminás en', anos(r.k), 'texto'], ['Antes de lo previsto', Math.max(0, k - r.k), 'num', 'meses']], `Terminás <strong>${anos(Math.max(0, k - r.k))}</strong> antes.`); },
    claves: [/abono|adelantar.*(prestamo|hipoteca|cuotas)/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'credito-carro', prioridad: 14, titulo: 'Crédito para carro', corto: 'Cuota, prima y costo total.',
    desc: 'Calculá la cuota de un crédito para carro con prima y seguro, y cuánto terminás pagando.',
    fuentes: [F.usura], ayuda: 'El seguro voluntario suele ser obligatorio mientras dura el crédito. Sumá también marchamo y mantenimiento.', campos: [din('p', 'Precio del carro', 9000000), pct('i', 'Prima', 20), pct('t', 'Tasa anual', 10), num('k', 'Plazo', 84, 'meses'), din('s', 'Seguro por mes', 35000)],
    calcular(v) { const k = entero(v.k), m = v.p * (1 - Math.min(100, pos(v.i)) / 100); if (!(m > 0 && k)) return error('Completá precio, prima y plazo.'); const q = pago(m, pos(v.t) / 1200, k); return salida('Pago por mes', q + pos(v.s), [['Cuota del crédito', q], ['Prima', v.p - m], ['Intereses', q * k - m], ['El carro te sale en total', v.p + q * k - m]], `Pagás <strong>${$f(q + pos(v.s))}</strong> por mes, con seguro.`); },
    claves: [/(prestamo|credito|financiar).*(carro|vehiculo|moto)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });
  T({
    id: 'deuda-tarjeta', prioridad: 12, titulo: 'Pagar una deuda de tarjeta', corto: 'Cuánto tardás y cuánto pagás de más.',
    desc: 'Poné lo que debés en la tarjeta y lo que podés pagar por mes, y mirá en cuánto tiempo terminás.',
    fuentes: [F.usura], ayuda: `La tasa típica de las tarjetas en colones era de ${n(D.medianaTarjeta)}% por año a fines de 2026. Supone que no usás más la tarjeta.`, campos: [din('m', 'Lo que debés', 1000000), pct('t', 'Tasa anual', D.medianaTarjeta), din('c', 'Podés pagar por mes', 60000)],
    calcular(v) { if (!(v.m > 0 && v.c > 0)) return error('Completá la deuda y el pago.'); const i = pos(v.t) / 1200, r = saldar(v.m, i, v.c); if (!r) return error(`Con ese pago la deuda no baja: solo los intereses son ${$f(v.m * i)} por mes.`); const s = saldar(v.m, i, v.c * 1.5); return salida('Terminás en', anos(r.k), [['Intereses', $f(r.int), 'texto'], ['Total que pagás', $f(v.m + r.int), 'texto'], ['Si pagás la mitad más', `${anos(s.k)}, ahorrás ${$f(r.int - s.int)}`, 'texto']], `Vas a pagar <strong>${$f(r.int)}</strong> de intereses.`, { f: 'texto' }); },
    claves: [/tarjeta(?!.*(comision|datafono|cobrar))|pago minimo/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], t: h.pct })
  });
  T({
    id: 'unificar-deudas', prioridad: 18, titulo: 'Unificar deudas: ¿conviene?', tituloCorto: 'Unificar deudas', corto: 'Una sola cuota contra lo que pagás hoy.',
    desc: 'Compará lo que pagás hoy por tus deudas con un solo préstamo que las junte.',
    fuentes: [F.usura], ayuda: 'Una cuota más baja puede salir más cara si el plazo es más largo. Mirá el total, no solo la cuota.', campos: [din('m', 'Total que debés hoy', 4000000), pct('a', 'Tasa promedio de hoy', 32), din('c', 'Lo que pagás hoy por mes', 170000), pct('t', 'Tasa del préstamo nuevo', 18), num('k', 'Plazo nuevo', 48, 'meses'), pct('g', 'Comisión y gastos', 3)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); const m = v.m * (1 + pos(v.g) / 100), q = pago(m, pos(v.t) / 1200, k), r = saldar(v.m, pos(v.a) / 1200, v.c), nu = q * k; if (!r) return salida('Cuota nueva', q, [['Total con el préstamo nuevo', nu]], 'Con lo que pagás hoy la deuda no baja nunca: unificar te da una fecha de salida.'); const x = v.m + r.int; return salida(nu < x ? 'Ahorrás' : 'Pagás de más', Math.abs(x - nu), [['Cuota nueva', q], ['Total con el préstamo nuevo', nu], ['Total si seguís igual', x], ['Terminás hoy en', anos(r.k), 'texto']], nu < x ? 'En total, <strong>conviene unificar</strong>.' : 'En total <strong>no conviene</strong>, aunque la cuota baje.'); },
    claves: [/unificar|refundir|juntar deudas/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'cdp', prioridad: 11, titulo: 'Calculadora de certificados a plazo (CDP)', tituloCorto: 'Certificado a plazo (CDP)', corto: 'Interés neto, después del 15%.',
    desc: 'Calculá cuánto ganás con un certificado de depósito a plazo después del impuesto y de la inflación.',
    fuentes: [F_CDP, F.ipc], ayuda: `En noviembre de 2026 el promedio neto en colones era de 3,94% por año: 3,57% en bancos públicos, 4,00% en privados y 4,55% en cooperativas. Si la tasa que te dan ya es neta, poné 0 en el impuesto. La inflación de los últimos doce meses era de ${n(D.inflacion)}%.`, campos: [din('m', 'Monto', 2000000), pct('t', 'Tasa bruta anual', 4.6), num('k', 'Plazo', 360, 'días'), pct('i', 'Impuesto', 15), pct('f', 'Inflación anual', D.inflacion)],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completá monto y plazo.'); const b = v.m * pos(v.t) / 100 * v.k / 360, q = b * (1 - pos(v.i) / 100), tn = pos(v.t) * (1 - pos(v.i) / 100); return salida('Ganás', q, [['Interés bruto', b], ['Impuesto', -(b - q)], ['Recibís al final', v.m + q], ['Tasa neta', tn, 'pct'], ['Sobre la inflación', ((1 + tn / 100) / (1 + pos(v.f) / 100) - 1) * 100, 'pct']], `Recibís <strong>${$f(v.m + q)}</strong> al vencer.`); },
    claves: [/\bcdp\b|certificado.*plazo|deposito a plazo|invertir/], desdeTexto: h => ({ m: primero(h), t: h.pct })
  });
  T({
    id: 'colones-o-dolares', prioridad: 20, titulo: 'Ahorrar en colones o en dólares', corto: 'Qué rinde más según el tipo de cambio.',
    desc: 'Compará un ahorro en colones con uno en dólares según las tasas y lo que creas que pase con el dólar.',
    fuentes: [F.bccr], ayuda: `Nadie sabe cuánto va a valer el dólar: probá varios precios finales. ${NOTA}`, campos: [din('m', 'Ahorro en colones', 2000000), pct('a', 'Tasa neta en colones', 3.9), pct('b', 'Tasa neta en dólares', 3), num('c', 'Dólar hoy, venta', D.venta, 'colones'), num('d', 'Dólar dentro de un año, compra', 445, 'colones')],
    calcular(v) { if (!(v.m > 0 && v.c > 0 && v.d > 0)) return error('Completá los datos.'); const a = v.m * (1 + pos(v.a) / 100), b = v.m / v.c * (1 + pos(v.b) / 100) * v.d, e = v.c * (1 + pos(v.a) / 100) / (1 + pos(v.b) / 100); return salida('Rinde más', a > b ? 'Colones' : 'Dólares', [['En colones, en un año', $f(a), 'texto'], ['En dólares, en un año', $f(b), 'texto'], ['Dólar que empata', $f(e), 'texto']], `El dólar tendría que pasar de <strong>${$f(e)}</strong> para que gane el ahorro en dólares.`, { f: 'texto' }); },
    claves: [/colones o (en )?dolares|ahorrar en dolares/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'inflacion', prioridad: 15, titulo: 'Inflación y tu salario', corto: 'Cuánto subieron los precios en un año.',
    desc: 'Compará el aumento de tu salario con la inflación de Costa Rica y mirá si ganaste o perdiste poder de compra.',
    fuentes: [F.ipc], ayuda: `La inflación de los doce meses a noviembre de 2026 fue de ${n(D.inflacion)}%, después de ocho meses seguidos en negativo ese año (de enero a agosto). Podés cambiarla por la del período que quieras.`, campos: [din('a', 'Salario hace un año', 600000), din('b', 'Salario hoy', 610000), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completá los dos salarios.'); const q = v.a * (1 + (v.i || 0) / 100), r = (v.b / q - 1) * 100; return salida(r >= 0 ? 'Ganaste poder de compra' : 'Perdiste poder de compra', Math.abs(r), [['Tu aumento', (v.b / v.a - 1) * 100, 'pct'], ['Salario que empata la inflación', q], ['Diferencia por mes', v.b - q]], r >= 0 ? `Con tu salario comprás un <strong>${n(r)}%</strong> más que hace un año.` : `Te faltan <strong>${$f(q - v.b)}</strong> por mes para empatar.`, { f: 'pct' }); },
    claves: [/inflacion/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
  T({
    id: 'presupuesto', prioridad: 22, titulo: 'Presupuesto del mes', corto: 'Repartí tu salario en tres partes.',
    desc: 'Repartí tu ingreso neto entre gastos fijos, gustos y ahorro, y guardá aparte marchamo y aguinaldo.',
    fuentes: [F.renta], ayuda: 'La regla 50-30-20 es solo un punto de partida. El marchamo se paga en diciembre: conviene apartar una parte cada mes.', campos: [din('g', 'Ingreso neto por mes', 700000), pct('a', 'Gastos fijos', 50), pct('b', 'Gustos', 30), din('m', 'Marchamo que esperás pagar', 200000)],
    calcular(v) { if (!(v.g > 0)) return error('Escribí tu ingreso.'); const m = pos(v.m) / 12, q = pos(v.g - m), a = q * pos(v.a) / 100, b = q * pos(v.b) / 100, c = q - a - b; if (c < 0) return error('Los porcentajes pasan de 100.'); return salida('Para ahorrar', c, [['Gastos fijos', a], ['Gustos', b], ['Marchamo, por mes', m], ['Ahorro en el año', c * 12]], `Podés apartar <strong>${$f(c)}</strong> por mes.`, { barra: [['Fijos', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', c, COR.d], ['Marchamo', m, COR.b]] }); },
    claves: [/presupuesto|repartir.*salario/], desdeTexto: h => ({ g: primero(h) })
  });
  T({
    id: 'fondo-de-emergencia', prioridad: 23, titulo: 'Fondo de emergencia', corto: 'Cuánto tener guardado por las dudas.',
    desc: 'Calculá cuánto necesitás guardado para cubrir tus gastos si te quedás sin ingresos.',
    fuentes: [F.cesantia], ayuda: 'En Costa Rica no hay seguro de desempleo: si te quedás sin trabajo contás con la cesantía, el FCL y tus ahorros. Se suelen recomendar entre tres y seis meses de gastos.', campos: [din('g', 'Gastos por mes', 500000), num('m', 'Meses a cubrir', 4, 'meses'), din('t', 'Ya tenés guardado', 300000), din('a', 'Podés ahorrar por mes', 60000)],
    calcular(v) { const q = pos(v.g) * pos(v.m), f = pos(q - pos(v.t)); if (!q) return error('Completá gastos y meses.'); return salida('Tu fondo', q, [['Te falta', f], f && v.a > 0 && ['Lo juntás en', Math.ceil(f / v.a), 'num', 'meses']], f ? `Te faltan <strong>${$f(f)}</strong>.` : 'Ya tenés tu fondo completo.'); },
    claves: [/fondo de emergencia/], desdeTexto: h => ({ g: primero(h) })
  });
})();
