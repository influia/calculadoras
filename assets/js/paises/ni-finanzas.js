/* Nicaragua: dólar, remesas, préstamos, tarjetas y ahorro */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, neto, pago, error, salida, R, din, pct, num, op, siNo, sal, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d)), us = x => C.fmt(x, 'usd', 'ni');
  const tc = (v, nota = 'Escribí el de tu banco.') => num('tc', 'Precio del dólar', v, 'córdobas', nota);
  const NOTA = `El tipo de cambio oficial es de C$${D.dolar} por dólar y sigue fijo durante todo 2027. Los bancos compran un poco más barato y venden un poco más caro: a fines de diciembre de 2026 rondaban C$${n(D.compra)} y C$${n(D.venta)}.`;
  /* Meses para saldar una deuda con pago fijo */
  const saldar = (m, i, c) => { let s = m, k = 0, int = 0; while (s > 0.5 && k < 1200) { const x = s * i; if (c <= x) return null; int += x; s = s + x - Math.min(c, s + x); k++; } return { k, int }; };
  const tasaDe = (m, c, k) => { let a = 0, b = 1; for (let j = 0; j < 80; j++) { const x = (a + b) / 2; if (pago(m, x, k) < c) a = x; else b = x; } return b; };
  const anos = k => { const y = Math.floor(k / 12), m = k % 12; return [y && `${y} año${y > 1 ? 's' : ''}`, (m || !y) && `${m} mes${m === 1 ? '' : 'es'}`].filter(Boolean).join(' y '); };

  T({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 6, titulo: 'Dólares a córdobas', corto: 'Con el dólar oficial o el de tu banco.',
    desc: 'Convertí dólares a córdobas o córdobas a dólares con el tipo de cambio oficial de Nicaragua o el precio de tu banco.',
    fuentes: [F.bcn, F.bancos], ayuda: `${NOTA} El oficial sirve para impuestos y contratos. Si vas a cambiar billetes, usá el precio de compra o de venta de tu banco.`, campos: [num('m', 'Monto', 100), op('q', '¿Qué querés hacer?', 'v', [['v', 'Pasar dólares a córdobas'], ['c', 'Pasar córdobas a dólares']]), tc(D.dolar, 'Aparece el oficial. Podés poner el de tu banco.')],
    calcular(v) { if (!(v.m > 0 && v.tc > 0)) return error('Completá el monto y el precio.'); const a = v.q === 'v', x = a ? v.m * v.tc : v.m / v.tc, b = a ? v.m * D.compra : v.m / D.venta; return salida(a ? 'En córdobas' : 'En dólares', a ? $f(x) : us(x), [['Precio usado', `C$${v.tc}`, 'texto'], [a ? 'En un banco te darían cerca de' : 'En un banco comprarías cerca de', a ? $f(b) : us(b), 'texto']], a ? `${us(v.m)} son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${us(x)}</strong>.`, { f: 'texto' }); },
    claves: [/dolar(?!.*(salario|gano|sueldo))|tipo de cambio/], desdeTexto: h => ({ m: primero(h), q: /cordobas a dolar|comprar dolar/.test(h.texto) ? 'c' : 'v' })
  });
  T({
    id: 'salario-en-dolares', cat: 'dolar', prioridad: 20, titulo: 'Tu salario en dólares', corto: 'Cuántos dólares te quedan por mes.',
    desc: 'Pasá tu salario en córdobas a dólares, bruto y neto, para comparar ofertas.',
    fuentes: [F.bcn, F.ir], ayuda: NOTA, campos: [sal(20000), tc(D.dolar)],
    calcular(v) { if (!(v.sal > 0 && v.tc > 0)) return error('Completá el salario y el precio.'); const q = neto(v.sal).neto; return salida('Neto por mes', us(q / v.tc), [['Bruto', us(v.sal / v.tc), 'texto'], ['Neto del año, con aguinaldo', us((q * 12 + v.sal) / v.tc), 'texto']], `Tu neto de ${$f(q)} equivale a <strong>${us(q / v.tc)}</strong>.`, { f: 'texto' }); },
    claves: [/(salario|sueldo).*dolar|dolar.*(salario|sueldo)/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'cambiar-dolares', cat: 'dolar', prioridad: 14, titulo: 'Qué banco paga mejor tus dólares', tituloCorto: 'Dónde cambiar dólares', corto: 'La diferencia entre dos bancos.',
    desc: 'Compará el precio del dólar en dos bancos y mirá cuánto ganás por elegir el mejor.',
    fuentes: [F.bancos], ayuda: 'El 30 de diciembre de 2026 los bancos compraban el dólar entre C$36.20 y C$36.45, y lo vendían entre C$37.12 y C$37.18. Cada uno pone su precio: miralos antes de ir. Los cambistas de la calle pueden pagar otra cosa, con más riesgo.', campos: [num('m', 'Dólares', 500, 'US$'), op('q', '¿Qué vas a hacer?', 'v', [['v', 'Vender dólares'], ['c', 'Comprar dólares']]), num('a', 'Precio del primer banco', 36.20, 'córdobas'), num('b', 'Precio del segundo banco', 36.45, 'córdobas')],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completá los datos.'); const d = Math.abs(v.a - v.b) * v.m, may = v.a > v.b ? 'primero' : 'segundo', men = v.a > v.b ? 'segundo' : 'primero'; return salida('Diferencia', d, [['En el primer banco', v.a * v.m], ['En el segundo banco', v.b * v.m]], d ? `Te conviene el <strong>${v.q === 'v' ? may : men}</strong>.` : 'Los dos dan lo mismo.'); },
    claves: [/(cambiar|vender) dolares|que banco/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'remesas', cat: 'dolar', prioridad: 9, titulo: 'Remesas a Nicaragua: cuánto llega', tituloCorto: 'Remesas', corto: 'Después de la comisión y el cambio.',
    desc: 'Calculá cuántos dólares y córdobas recibe tu familia cuando mandás plata desde el exterior.',
    fuentes: [F.bancos], ayuda: 'La comisión y el cambio dependen de la empresa. En Nicaragua casi todas pagan en dólares o en córdobas: si elegís córdobas, mirá a qué precio te los cambian. Compará siempre lo que llega, no solo la comisión.', campos: [num('m', 'Mandan', 200, 'US$'), num('c', 'Comisión del envío', 5, 'US$'), num('t', 'Precio al que pagan el dólar', 36.2, 'córdobas'), num('v', 'Envíos por año', 12, 'envíos')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá el monto y el precio.'); const q = pos(v.m - pos(v.c)), x = q * v.t, p = v.m * D.dolar - x; return salida('Llegan', x, [['En dólares', us(q), 'texto'], ['Se pierde en comisión y cambio', p], ['Costo total', p / (v.m * D.dolar) * 100, 'pct'], ['En el año se pierden', p * pos(v.v)]], `De ${us(v.m)} llegan <strong>${$f(x)}</strong>, si la comisión sale del envío.`); },
    claves: [/remesa|mandar (plata|dinero)|western union/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'prestamo-personal', prioridad: 10, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota, intereses y tasa real.',
    desc: 'Calculá la cuota de un préstamo en córdobas o dólares, los intereses y la tasa con todos los costos.',
    fuentes: [F.tasas], ayuda: 'En octubre de 2026 los bancos cobraban por préstamos personales en promedio 17.31% en dólares a corto plazo y 15.05% a largo. En córdobas, 9.81% y 16.46%. Las financieras y casas de crédito cobran bastante más. Si el préstamo es en dólares, poné el monto pasado a córdobas.', campos: [din('m', 'Monto', 50000), pct('t', 'Tasa anual', 17), num('k', 'Plazo', 24, 'meses'), pct('c', 'Comisión de desembolso', 2), din('s', 'Seguro por mes', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá monto y plazo.'); const q = pago(v.m, pos(v.t) / 1200, k), com = v.m * pos(v.c) / 100, tot = q * k + com + pos(v.s) * k, r = tasaDe(Math.max(1, v.m - com), q + pos(v.s), k) * 1200; return salida('Cuota por mes', q + pos(v.s), [['Intereses', q * k - v.m], ['Comisión', com], ['Total que pagás', tot], ['Tasa con todos los costos', r, 'pct']], `Pagás <strong>${$f(q + pos(v.s))}</strong> por mes.`, { barra: [['Préstamo', v.m, COR.a], ['Costos', tot - v.m, COR.b]] }); },
    claves: [/prestamo(?!.*(casa|vivienda|carro|moto))|credito personal/], desdeTexto: h => ({ m: primero(h), t: h.pct, k: h.meses })
  });
  T({
    id: 'tasa-legal', prioridad: 13, titulo: '¿Te están cobrando intereses de más?', tituloCorto: 'Tasa legal de un préstamo', corto: 'La tasa real contra la que permite la ley.',
    desc: 'Poné lo que te prestaron y lo que pagás, y compará la tasa con el máximo legal para préstamos entre particulares.',
    fuentes: [F.tasaBcn], ayuda: `En un préstamo entre personas, la tasa no puede pasar del promedio de los bancos que publica el Banco Central: ${n(D.tasaBcn)}% anual en diciembre de 2026 (Ley 176). En ventas a plazos y préstamos con garantía prendaria, el tope es el doble de ese promedio (Ley 842). La tasa cambia cada mes. Los bancos y las microfinancieras tienen sus propias reglas.`, campos: [din('m', 'Te entregaron', 10000), din('c', 'Pagás por mes', 1000), num('k', 'Cuotas', 12, 'cuotas'), op('q', '¿Quién te prestó?', 'p', [['p', 'Una persona'], ['v', 'Compra a plazos o casa de empeño']])],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te dieron.'); const t = tasaDe(v.m, v.c, k) * 1200, x = D.tasaBcn * (v.q === 'p' ? 1 : 2), leg = pago(v.m, x / 1200, k); return salida('Tu tasa anual', t, [['Máximo de referencia', x, 'pct'], ['Total que devolvés', $f(v.c * k), 'texto'], ['Cuota con la tasa máxima', $f(leg), 'texto']], t > x ? 'La tasa <strong>supera el máximo</strong> de referencia. Consultá con un abogado o con la Dirección de Protección al Consumidor.' : 'Está dentro del máximo de referencia.', { f: 'pct' }); },
    claves: [/usura|tasa (maxima|legal)|prestamista|empeno/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });
  T({
    id: 'prestamo-vivienda', prioridad: 9, titulo: 'Calculadora de préstamo para vivienda', tituloCorto: 'Préstamo para vivienda', corto: 'Cuota, prima e ingreso que piden.',
    desc: 'Calculá la cuota de un crédito hipotecario en dólares, la prima, los intereses y el salario que te van a pedir.',
    fuentes: [F.tasas], ayuda: `En octubre de 2026 la tasa hipotecaria promedio en dólares era de 8.36% a largo plazo. Los préstamos con subsidio del INVUR son más baratos. Casi todos se dan en dólares: acá pasamos la cuota a córdobas con el oficial, C$${D.dolar}.`, campos: [num('p', 'Precio de la casa', 45000, 'US$'), pct('i', 'Prima', 15), pct('t', 'Tasa anual', 8.4), num('y', 'Plazo', 20, 'años'), num('s', 'Seguros por mes', 25, 'US$'), pct('r', 'Parte del ingreso para la cuota', 35)],
    calcular(v) { const k = entero(v.y * 12), m = v.p * (1 - Math.min(100, pos(v.i)) / 100); if (!(m > 0 && k && v.r > 0)) return error('Completá precio, plazo y prima.'); const q = pago(m, pos(v.t) / 1200, k), c = q + pos(v.s); return salida('Cuota por mes', us(c), [['En córdobas', $f(c * D.dolar), 'texto'], ['Préstamo', us(m), 'texto'], ['Prima', us(v.p - m), 'texto'], ['Intereses en todo el plazo', us(q * k - m), 'texto'], ['Ingreso neto que piden', us(c / (v.r / 100)), 'texto']], `Pagarías <strong>${us(c)}</strong> por mes durante ${n(v.y)} años.`, { f: 'texto' }); },
    claves: [/hipotec|(prestamo|credito).*(casa|vivienda)/], desdeTexto: h => ({ p: primero(h), y: h.anios, t: h.pct })
  });
  T({
    id: 'cuanto-me-prestan', prioridad: 15, titulo: 'Cuánto me prestan para una casa', corto: 'Según lo que gana tu hogar.',
    desc: 'Con el ingreso neto de tu hogar y tus deudas, calculá el préstamo máximo y el precio de casa que podés buscar.',
    fuentes: [F.tasas], ayuda: 'Los bancos aceptan que las cuotas ocupen cierta parte del ingreso neto. Probá con 30% y 40% para ver el rango. El resultado está en dólares, como los créditos.', campos: [din('g', 'Ingreso neto del hogar', 35000), din('o', 'Otras cuotas por mes', 2000), pct('r', 'Parte del ingreso para cuotas', 35), pct('t', 'Tasa anual', 8.4), num('y', 'Plazo', 20, 'años'), pct('i', 'Prima', 15)],
    calcular(v) { const k = entero(v.y * 12), c = (pos(v.g) * pos(v.r) / 100 - pos(v.o)) / D.dolar; if (!(c > 0 && k)) return error('Con esos ingresos y deudas no queda lugar para una cuota.'); const i = pos(v.t) / 1200, m = i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k, p = m / (1 - Math.min(95, pos(v.i)) / 100); return salida('Te prestarían hasta', us(m), [['Cuota máxima', us(c), 'texto'], ['Precio de casa', us(p), 'texto'], ['Prima que necesitás', us(p - m), 'texto']], `Podés buscar casas de hasta <strong>${us(p)}</strong>.`, { f: 'texto' }); },
    claves: [/cuanto me prestan/], desdeTexto: h => ({ g: primero(h) })
  });
  T({
    id: 'abonos-extraordinarios', prioridad: 21, titulo: 'Abonar de más a un préstamo', corto: 'Cuántos meses e intereses te ahorrás.',
    desc: 'Mirá cuánto te ahorrás si pagás un poco más cada mes o hacés un abono grande al principal.',
    fuentes: [F.tasas], ayuda: 'Supone que mantenés la cuota y acortás el plazo. Pedile al banco que aplique el abono al principal y preguntá si cobra por pago anticipado.', campos: [din('m', 'Saldo de hoy', 600000), pct('t', 'Tasa anual', 9), num('k', 'Meses que faltan', 180, 'meses'), din('e', 'Extra por mes', 1000), din('u', 'Abono único hoy', 0)],
    calcular(v) { const k = entero(v.k), i = pos(v.t) / 1200; if (!(v.m > 0 && k)) return error('Completá saldo y meses.'); if (pos(v.u) >= v.m) return error('Con ese abono ya cancelás el préstamo.'); const c = pago(v.m, i, k), a = c * k - v.m, r = saldar(v.m - pos(v.u), i, c + pos(v.e)), q = Math.max(0, k - r.k); return salida('Ahorrás en intereses', Math.max(0, a - r.int), [['Cuota actual', c], ['Terminás en', anos(r.k), 'texto'], ['Antes de lo previsto', q, 'num', 'meses']], `Terminás <strong>${anos(q)}</strong> antes.`); },
    claves: [/abono|adelantar.*(prestamo|cuotas)/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'credito-carro', prioridad: 16, titulo: 'Crédito para carro o moto', corto: 'Cuota, prima y costo total.',
    desc: 'Calculá la cuota de un crédito para carro o moto con prima y seguro, y cuánto terminás pagando.',
    fuentes: [F.tasas], ayuda: 'Las motos financiadas en tienda suelen tener tasas mucho más altas que las del banco: pedí la tasa anual por escrito. El seguro contra daños suele ser obligatorio mientras debés.', campos: [din('p', 'Precio', 550000), pct('i', 'Prima', 20), pct('t', 'Tasa anual', 11), num('k', 'Plazo', 60, 'meses'), din('s', 'Seguro por mes', 1500)],
    calcular(v) { const k = entero(v.k), m = v.p * (1 - Math.min(100, pos(v.i)) / 100); if (!(m > 0 && k)) return error('Completá precio, prima y plazo.'); const q = pago(m, pos(v.t) / 1200, k); return salida('Pago por mes', q + pos(v.s), [['Cuota del crédito', q], ['Prima', v.p - m], ['Intereses', q * k - m], ['Te sale en total', v.p + q * k - m]], `Pagás <strong>${$f(q + pos(v.s))}</strong> por mes, con seguro.`); },
    claves: [/(prestamo|credito|financiar).*(carro|vehiculo|moto)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });
  T({
    id: 'deuda-tarjeta', prioridad: 12, titulo: 'Pagar una deuda de tarjeta', corto: 'Cuánto tardás y cuánto pagás de más.',
    desc: 'Poné lo que debés en la tarjeta y lo que podés pagar por mes, y mirá en cuánto tiempo terminás.',
    fuentes: [{ t: 'BAC: tasas de tarjetas en Nicaragua', url: 'https://www.baccredomatic.com/es-ni' }], ayuda: 'En 2026 las tarjetas de uno de los bancos más grandes cobraban entre 22.44% y 24.96% por año en córdobas. Supone que no usás más la tarjeta y no suma mora ni membresía.', campos: [din('m', 'Lo que debés', 30000), pct('t', 'Tasa anual', 24.96), din('c', 'Podés pagar por mes', 2000)],
    calcular(v) { if (!(v.m > 0 && v.c > 0)) return error('Completá la deuda y el pago.'); const i = pos(v.t) / 1200, r = saldar(v.m, i, v.c); if (!r) return error(`Con ese pago la deuda no baja: solo los intereses son ${$f(v.m * i)} por mes.`); const s = saldar(v.m, i, v.c * 1.5); return salida('Terminás en', anos(r.k), [['Intereses', $f(r.int), 'texto'], ['Total que pagás', $f(v.m + r.int), 'texto'], ['Si pagás la mitad más', `${anos(s.k)}, ahorrás ${$f(r.int - s.int)}`, 'texto']], `Vas a pagar <strong>${$f(r.int)}</strong> de intereses.`, { f: 'texto' }); },
    claves: [/tarjeta(?!.*(comision|\bpos\b|cobrar))|pago minimo/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], t: h.pct })
  });
  T({
    id: 'unificar-deudas', prioridad: 19, titulo: 'Unificar deudas: ¿conviene?', tituloCorto: 'Unificar deudas', corto: 'Una sola cuota contra lo que pagás hoy.',
    desc: 'Compará lo que pagás hoy por tus deudas con un solo préstamo que las junte.',
    fuentes: [F.tasas], ayuda: 'Una cuota más baja puede salir más cara si el plazo es más largo. Mirá el total, no solo la cuota.', campos: [din('m', 'Total que debés hoy', 80000), pct('a', 'Tasa promedio de hoy', 30), din('c', 'Lo que pagás hoy por mes', 4000), pct('t', 'Tasa del préstamo nuevo', 17), num('k', 'Plazo nuevo', 36, 'meses'), pct('g', 'Comisión y gastos', 2)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); const m = v.m * (1 + pos(v.g) / 100), q = pago(m, pos(v.t) / 1200, k), r = saldar(v.m, pos(v.a) / 1200, v.c), nu = q * k; if (!r) return salida('Cuota nueva', q, [['Total con el préstamo nuevo', nu]], 'Con lo que pagás hoy la deuda no baja nunca: unificar te da una fecha de salida.'); const x = v.m + r.int; return salida(nu < x ? 'Ahorrás' : 'Pagás de más', Math.abs(x - nu), [['Cuota nueva', q], ['Total con el préstamo nuevo', nu], ['Total si seguís igual', x], ['Terminás hoy en', anos(r.k), 'texto']], nu < x ? 'En total, <strong>conviene unificar</strong>.' : 'En total <strong>no conviene</strong>, aunque la cuota baje.'); },
    claves: [/unificar|consolidar|juntar deudas/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'certificado-a-plazo', prioridad: 11, titulo: 'Certificado a plazo fijo en Nicaragua', tituloCorto: 'Certificado a plazo', corto: 'Interés neto, después del 15%.',
    desc: 'Calculá cuánto ganás con un certificado a plazo después del impuesto y de la inflación.',
    fuentes: [F.retenciones, F.ipc], ayuda: `Los intereses pagan 15% de IR, que retiene el banco. La inflación de los doce meses a noviembre de 2026 fue de ${n(D.inflacion)}%. La tasa del ejemplo es un supuesto: poné la que te ofrece tu banco.`, campos: [din('m', 'Monto', 100000), pct('t', 'Tasa bruta anual', 5), num('k', 'Plazo', 360, 'días'), pct('i', 'Impuesto', 15), pct('f', 'Inflación anual', D.inflacion)],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completá monto y plazo.'); const b = v.m * pos(v.t) / 100 * v.k / 360, q = b * (1 - pos(v.i) / 100), tn = pos(v.t) * (1 - pos(v.i) / 100); return salida('Ganás', q, [['Interés bruto', b], ['Impuesto', -(b - q)], ['Recibís al final', v.m + q], ['Tasa neta', tn, 'pct'], ['Sobre la inflación', ((1 + tn / 100) / (1 + pos(v.f) / 100) - 1) * 100, 'pct']], `Recibís <strong>${$f(v.m + q)}</strong> al vencer.`); },
    claves: [/certificado.*plazo|deposito a plazo|plazo fijo|invertir/], desdeTexto: h => ({ m: primero(h), t: h.pct })
  });
  T({
    id: 'cordobas-o-dolares', cat: 'dolar', prioridad: 17, titulo: 'Ahorrar en córdobas o en dólares', corto: 'Con el dólar fijo, manda la tasa.',
    desc: 'Compará un ahorro en córdobas con uno en dólares según las tasas y el precio del dólar.',
    fuentes: [F.bcn, F.bancos], ayuda: `${NOTA} Pasar de una moneda a otra y volver cuesta cerca de 2%, por la diferencia entre compra y venta. Si el banco central cambiara su política, la cuenta sería otra: probá con otro precio final.`, campos: [din('m', 'Ahorro en córdobas', 100000), pct('a', 'Tasa neta en córdobas', 4), pct('b', 'Tasa neta en dólares', 3), num('c', 'Dólar hoy, venta', D.venta, 'córdobas'), num('d', 'Dólar en un año, compra', D.compra, 'córdobas')],
    calcular(v) { if (!(v.m > 0 && v.c > 0 && v.d > 0)) return error('Completá los datos.'); const a = v.m * (1 + pos(v.a) / 100), b = v.m / v.c * (1 + pos(v.b) / 100) * v.d, e = v.c * (1 + pos(v.a) / 100) / (1 + pos(v.b) / 100); return salida('Rinde más', a > b ? 'Córdobas' : 'Dólares', [['En córdobas, en un año', $f(a), 'texto'], ['En dólares, en un año', $f(b), 'texto'], ['Dólar que empata', `C$${n(e)}`, 'texto']], `El dólar tendría que pasar de <strong>C$${n(e)}</strong> para que gane el ahorro en dólares.`, { f: 'texto' }); },
    claves: [/cordobas o (en )?dolares|ahorrar en dolares/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'inflacion', prioridad: 14, titulo: 'Inflación y tu salario', corto: '¿Tu sueldo le gana a los precios?',
    desc: 'Compará el aumento de tu salario con la inflación de Nicaragua y mirá si ganaste o perdiste poder de compra.',
    fuentes: [F.ipc], ayuda: `En los doce meses a noviembre de 2026 los precios subieron ${n(D.inflacion)}%, y ${n(D.inflacionMes)}% solo en ese mes. Podés cambiarla por la del período que quieras.`, campos: [din('a', 'Salario hace un año', 12000), din('b', 'Salario hoy', 12300), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completá los dos salarios.'); const q = v.a * (1 + (v.i || 0) / 100), r = (v.b / q - 1) * 100; return salida(r >= 0 ? 'Ganaste poder de compra' : 'Perdiste poder de compra', Math.abs(r), [['Tu aumento', (v.b / v.a - 1) * 100, 'pct'], ['Salario que empata la inflación', $f(q), 'texto'], ['Diferencia por mes', $f(v.b - q), 'texto']], r >= 0 ? `Con tu salario comprás un <strong>${n(r)}%</strong> más que hace un año.` : `Te faltan <strong>${$f(q - v.b)}</strong> por mes para empatar.`, { f: 'pct' }); },
    claves: [/inflacion|poder de compra/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
  T({
    id: 'presupuesto', prioridad: 22, titulo: 'Presupuesto del mes', corto: 'Repartí tu ingreso en tres partes.',
    desc: 'Repartí tu ingreso neto entre gastos fijos, gustos y ahorro, y compará con la canasta básica.',
    fuentes: [F.canasta], ayuda: `La regla 50-30-20 es solo un punto de partida. La canasta básica de 53 productos costaba ${$f(D.canasta)} en noviembre de 2026: con ingresos cercanos a eso, los gastos fijos se llevan mucho más que la mitad.`, campos: [din('g', 'Ingreso neto del hogar', 30000), pct('a', 'Gastos fijos', 60), pct('b', 'Gustos', 25)],
    calcular(v) { if (!(v.g > 0)) return error('Escribí tu ingreso.'); const a = v.g * pos(v.a) / 100, b = v.g * pos(v.b) / 100, c = v.g - a - b; if (c < 0) return error('Los porcentajes pasan de 100.'); return salida('Para ahorrar', c, [['Gastos fijos', a], ['Gustos', b], ['Ahorro en el año', c * 12], ['Canastas básicas que cubre tu ingreso', v.g / D.canasta, 'num']], `Podés apartar <strong>${$f(c)}</strong> por mes.`, { barra: [['Fijos', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', c, COR.d]] }); },
    claves: [/presupuesto|repartir.*(salario|ingreso)/], desdeTexto: h => ({ g: primero(h) })
  });
  T({
    id: 'fondo-de-emergencia', prioridad: 23, titulo: 'Fondo de emergencia', corto: 'Cuánto tener guardado por las dudas.',
    desc: 'Calculá cuánto necesitás guardado para cubrir tus gastos si te quedás sin ingresos.',
    fuentes: [F.issa], ayuda: 'En Nicaragua no hay seguro de desempleo: si te quedás sin trabajo contás con tu liquidación y tus ahorros. Se suelen recomendar entre tres y seis meses de gastos.', campos: [din('g', 'Gastos por mes', 15000), num('m', 'Meses a cubrir', 3, 'meses'), din('t', 'Ya tenés guardado', 8000), din('a', 'Podés ahorrar por mes', 2000)],
    calcular(v) { const q = pos(v.g) * pos(v.m), f = pos(q - pos(v.t)); if (!q) return error('Completá gastos y meses.'); return salida('Tu fondo', q, [['Te falta', f], f && v.a > 0 && ['Lo juntás en', Math.ceil(f / v.a), 'num', 'meses']], f ? `Te faltan <strong>${$f(f)}</strong>.` : 'Ya tenés tu fondo completo.'); },
    claves: [/fondo de emergencia/], desdeTexto: h => ({ g: primero(h) })
  });
})();
