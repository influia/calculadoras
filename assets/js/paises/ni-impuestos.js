/* Nicaragua: IR, IVA, retenciones, alcaldía y trámites con la DGI */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, franjas, tasaAct, irAct, parse, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'impuestos' }, d));
  const us = x => C.fmt(x, 'usd', 'ni');

  T({
    id: 'iva', prioridad: 8, titulo: 'Calculadora de IVA de Nicaragua', tituloCorto: 'IVA', corto: 'Sumar o sacar el 15%.',
    desc: 'Agregá o quitá el IVA de 15% de un precio en córdobas y mirá cuánto es impuesto.',
    fuentes: [F.dgi, F.empresa], ayuda: 'La tasa general es de 15%. Hay productos exentos, como el arroz, los frijoles, el pollo, los huevos, las medicinas y los libros. Las exportaciones van con tasa 0%.', campos: [din('m', 'Monto', 1000), op('q', '¿Qué querés hacer?', 's', [['s', 'Sumar el IVA'], ['r', 'Sacar el IVA de un total']]), pct('t', 'Tasa', D.iva)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí un monto.'); const t = pos(v.t) / 100, b = v.q === 's' ? v.m : v.m / (1 + t), i = b * t; return salida(v.q === 's' ? 'Total con IVA' : 'Precio sin IVA', v.q === 's' ? b + i : b, [['Precio sin IVA', b], ['IVA', i], ['Total', b + i]], `El IVA es de <strong>${$f(i)}</strong>.`); },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), q: /(sin|sacar|quitar|restar|incluido)/.test(h.texto) ? 'r' : 's' })
  });
  T({
    id: 'ir-anual', prioridad: 11, titulo: 'IR anual: ¿pagás o te devuelven?', tituloCorto: 'IR anual', corto: 'Con la deducción de salud y educación.',
    desc: 'Calculá tu IR del año, restá lo que ya te retuvieron y mirá si te queda saldo a favor.',
    fuentes: [F.ir], ayuda: 'De los ingresos del año se resta el INSS y 25% de tus gastos en educación, salud y servicios profesionales, hasta C$20,000. Hacen falta facturas a tu nombre. La declaración se presenta hasta el último día de febrero; con dos empleadores el plazo es de 90 días.', campos: [din('i', 'Ingresos brutos del año', 360000), din('g', 'Gastos en salud, educación y profesionales', 40000), din('r', 'IR que ya te retuvieron', 45000)],
    calcular(v) { if (!(v.i > 0)) return error('Escribí tus ingresos.'); const s = v.i * D.inss / 100, d = Math.min(D.gastosTope, pos(v.g) * 0.25), b = pos(v.i - s - d), ir = franjas(b, D.renta), x = ir - pos(v.r); return salida(x > 0 ? 'Te falta pagar' : 'Saldo a favor', Math.abs(x), [['INSS', -s], ['Deducción por gastos', -d], ['Renta neta', b], ['IR del año', ir], ['Ya retenido', -pos(v.r)]], x > 0 ? `Te quedan por pagar <strong>${$f(x)}</strong>.` : `Podés reclamar <strong>${$f(-x)}</strong> a tu favor.`); },
    claves: [/\bir\b.*anual|declaracion.*(renta|\bir\b)|saldo a favor/], desdeTexto: h => ({ i: primero(h) })
  });
  T({
    id: 'deducir-gastos', prioridad: 17, titulo: 'Cuánto IR ahorrás con tus facturas', tituloCorto: 'Deducir gastos del IR', corto: 'Salud, educación y profesionales.',
    desc: 'Mirá cuánto baja tu IR si guardás las facturas de salud, educación y servicios profesionales.',
    fuentes: [F.ir], ayuda: 'Podés restar 25% de esos gastos, con un máximo de C$20,000 por año. Es decir, a partir de C$80,000 en facturas ya no suma más.', campos: [din('s', 'Salario bruto por mes', 25000), din('g', 'Gastos del año con factura', 50000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu salario.'); const b = v.s * 12 * (1 - D.inss / 100), d = Math.min(D.gastosTope, pos(v.g) * 0.25), a = franjas(b, D.renta) - franjas(pos(b - d), D.renta); return salida('Ahorrás en IR', a, [['Lo que podés restar', d], ['Máximo por año', D.gastosTope], ['IR sin facturas', franjas(b, D.renta)]], a ? `Con esas facturas pagás <strong>${$f(a)}</strong> menos.` : 'Con ese salario no pagás IR, así que no hay ahorro.'); },
    claves: [/deduc|facturas/], desdeTexto: h => ({ g: primero(h) })
  });
  const RET = [['bienes', 'Compra de bienes y servicios', 2], ['prof', 'Servicios profesionales de una persona', 10], ['tarjeta', 'Ventas cobradas con tarjeta', 1.5], ['agro', 'Productos agropecuarios', 3], ['madera', 'Madera', 5], ['alq', 'Alquiler de casa o local', 12], ['capital', 'Intereses, dividendos y regalías', 15], ['nores', 'Pago a una persona no residente', 20]];
  T({
    id: 'retenciones', prioridad: 10, titulo: 'Retenciones de IR en Nicaragua', tituloCorto: 'Retenciones de IR', corto: 'Cuánto te retienen según el pago.',
    desc: 'Elegí el tipo de pago y mirá cuánto IR se retiene y cuánto recibe quien cobra.',
    fuentes: [F.retenciones, F.alicuotas], ayuda: 'La retención se calcula sobre el precio sin IVA. La de bienes y servicios se aplica desde C$1,000 por factura. En alquileres de casas y locales es 15% sobre 80% del monto: 12% real. Quien retiene paga a la DGI en los primeros cinco días hábiles del mes siguiente.', campos: [din('m', 'Monto sin IVA', 10000), op('t', 'Tipo de pago', 'bienes', RET.map(x => [x[0], x[1]])), siNo('i', '¿La factura lleva IVA?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const p = RET.find(x => x[0] === v.t)[2], no = v.t === 'bienes' && v.m < 1000, r = no ? 0 : v.m * p / 100, i = v.i === 'si' ? v.m * D.iva / 100 : 0; return salida('Se retiene', r, [['Porcentaje', no ? 0 : p, 'pct'], i && ['IVA', i], ['Recibe quien cobra', v.m + i - r]], no ? 'Por debajo de C$1,000 no hay retención.' : `Se retienen <strong>${$f(r)}</strong> y se cobran ${$f(v.m + i - r)}.`, { ranking: { titulo: 'Porcentajes de retención', filas: RET.map(x => ({ id: x[0], l: x[1], v: v.m * x[2] / 100 })), actual: v.t } }); },
    claves: [/retencion|retienen/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'ir-honorarios', prioridad: 12, titulo: 'IR por servicios profesionales', corto: 'Retención de 10% y cuenta del año.',
    desc: 'Si facturás servicios profesionales, mirá cuánto te retienen y cuánto IR te corresponde en el año.',
    fuentes: [F.irAct, F.ley822, F.retenciones], ayuda: 'Cada cliente te retiene 10%, que es un adelanto. En la declaración anual restás tus gastos y pagás según la ganancia: 10% hasta C$100,000; 15% hasta 200,000; 20% hasta 350,000; 25% hasta 500,000, y 30% desde ahí. No es la tabla de los asalariados: el porcentaje va sobre toda la ganancia. Nunca se paga menos de 1% de los ingresos.', campos: [din('m', 'Facturás por mes, sin IVA', 30000), din('g', 'Gastos del negocio por mes', 6000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí cuánto facturás.'); const a = v.m * 12, u = pos(a - pos(v.g) * 12), ir = irAct(u, a), r = a * 0.1, x = ir - r; return salida('IR del año', ir, [['Ganancia del año', u], ['Porcentaje', tasaAct(u, a), 'pct'], ['Ya te retuvieron', r], [x > 0 ? 'Te falta pagar' : 'A tu favor', Math.abs(x)], ['Te queda por mes', (u - ir) / 12]], x > 0 ? `Apartá <strong>${$f(x / 12)}</strong> por mes para la declaración.` : `Las retenciones superan tu IR en <strong>${$f(-x)}</strong>.`); },
    claves: [/honorarios|servicios profesionales/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'ir-alquileres', prioridad: 15, titulo: 'IR por alquilar una casa', corto: '12% del alquiler, sin más cuentas.',
    desc: 'Calculá el impuesto que paga el dueño por alquilar una casa, un local o un vehículo.',
    fuentes: [F.retenciones], ayuda: 'Es un impuesto definitivo. En casas, terrenos y locales se paga 15% sobre 80% del alquiler: 12%. En vehículos, maquinaria y otros muebles, 15% sobre 70%: 10.5%. Si el inquilino es una empresa que retiene, ella lo descuenta y lo paga.', campos: [din('a', 'Alquiler por mes', 12000), op('t', '¿Qué alquilás?', '80', [['80', 'Casa, local o terreno'], ['70', 'Vehículo, maquinaria u otros']]), num('m', 'Meses alquilados en el año', 12, 'meses')],
    calcular(v) { if (!(v.a > 0)) return error('Escribí el alquiler.'); const p = 15 * v.t / 100, x = v.a * p / 100, m = Math.min(12, pos(v.m)); return salida('Impuesto por mes', x, [['Porcentaje real', p, 'pct'], ['En el año', x * m], ['Te queda por mes', v.a - x]], `Te quedan <strong>${$f(v.a - x)}</strong> por mes, antes de otros gastos.`); },
    claves: [/(impuesto|\bir\b).*(alquil|renta de casa)/], desdeTexto: h => ({ a: primero(h) })
  });
  T({
    id: 'ir-intereses', prioridad: 22, titulo: 'IR por intereses y dividendos', corto: '15% definitivo.',
    desc: 'Mirá cuánto te descuentan de los intereses de tus ahorros o de los dividendos.',
    fuentes: [F.retenciones, F.alicuotas], ayuda: 'El banco o la empresa retiene 15% y no tenés que declararlo otra vez. El impuesto se cobra sobre lo que ganás, no sobre el capital.', campos: [din('c', 'Capital', 100000), pct('t', 'Tasa anual', 4), num('m', 'Meses', 12, 'meses')],
    calcular(v) { const g = pos(v.c) * pos(v.t) / 100 * pos(v.m) / 12; if (!g) return error('Completá los datos.'); return salida('Impuesto', g * 0.15, [['Interés bruto', g], ['Interés neto', g * 0.85], ['Tasa neta', pos(v.t) * 0.85, 'pct']], `Te quedan <strong>${$f(g * 0.85)}</strong> de interés.`); },
    claves: [/(impuesto|\bir\b).*(interes|dividend)/], desdeTexto: h => ({ c: primero(h) })
  });
  const REG = [[50000, 1], [100000, 2], [200000, 3], [300000, 4], [400000, 5], [500000, 6], [Infinity, 7]];
  T({
    id: 'ir-venta-propiedad', prioridad: 13, titulo: 'IR por vender una casa, lote o carro', tituloCorto: 'IR por venta de bienes', corto: 'De 1% a 7% según el valor.',
    desc: 'Calculá la retención de IR que se paga al traspasar una propiedad o un vehículo que se inscribe en un registro.',
    fuentes: [F.alicuotas, F.dgi], ayuda: 'En los bienes que se inscriben en un registro público, la retención depende del valor en dólares: 1% hasta US$50,000; 2% hasta 100,000; 3% hasta 200,000; 4% hasta 300,000; 5% hasta 400,000; 6% hasta 500,000, y 7% por encima. Se aplica sobre el valor mayor entre la venta y el avalúo.', campos: [num('v', 'Valor en dólares', 45000, 'US$'), num('t', 'Tipo de cambio oficial', D.dolar, 'córdobas')],
    calcular(v) { if (!(v.v > 0 && v.t > 0)) return error('Completá el valor.'); const p = REG.find(x => v.v <= x[0])[1], i = v.v * p / 100; return salida('Impuesto', i * v.t, [['En dólares', us(i), 'texto'], ['Porcentaje', p, 'pct'], ['Valor en córdobas', v.v * v.t]], `Se paga <strong>${p}%</strong> del valor: ${us(i)}.`); },
    claves: [/(vend|venta|ganancia).*(casa|lote|terreno|propiedad|carro)/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'ibi', prioridad: 12, titulo: 'Calculadora de IBI', corto: 'El impuesto de tu casa en la alcaldía.',
    desc: 'Calculá el impuesto sobre bienes inmuebles de tu casa o terreno y el descuento por pagarlo antes de abril.',
    fuentes: [F.municipal], ayuda: 'Se paga 1% sobre 80% del valor catastral: 0.8% del valor. Si pagás todo en el primer trimestre tenés 10% de descuento. También podés pagar la mitad hasta el 31 de marzo y el resto hasta el 30 de junio.', campos: [din('v', 'Valor catastral', 800000), siNo('p', '¿Pagás todo antes del 31 de marzo?', 'si')],
    calcular(v) { if (!(v.v > 0)) return error('Escribí el valor.'); const a = v.v * 0.008, d = v.p === 'si' ? a * 0.1 : 0; return salida('Pagás en el año', a - d, [['Valor que paga impuesto', v.v * 0.8], ['IBI', a], d && ['Descuento de 10%', -d], !d && ['Cada mitad', a / 2]], d ? `Pagando a tiempo ahorrás <strong>${$f(d)}</strong>.` : `Son dos pagos de <strong>${$f(a / 2)}</strong>.`); },
    claves: [/\bibi\b|bienes inmuebles/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'recargo-dgi', prioridad: 18, titulo: 'Recargo de la DGI por pagar tarde', tituloCorto: 'Recargo por mora', corto: '2.5% o 5% por mes, con tope de 50%.',
    desc: 'Calculá el recargo por mora de un impuesto que no pagaste a tiempo en la DGI.',
    fuentes: [F.mora], ayuda: 'La reforma de 2006 al Código Tributario fijó 2.5% por cada mes o fracción en el IR propio y 5% en el IVA y en lo que retuviste a otros. El recargo no pasa de 50% de la deuda. Puede haber además una multa por declarar tarde.', campos: [din('m', 'Impuesto que debés', 20000), op('t', 'Tipo de deuda', '2.5', [['2.5', 'IR propio'], ['5', 'IVA o retenciones']]), dt('a', 'Vencía el', '2026-10-15'), dt('b', 'Vas a pagar el', '2027-01-10')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.m > 0) || !a || !b) return error('Completá los datos.'); if (b <= a) return error('Todavía está dentro del plazo.'); let k = 1; while (new Date(a.getFullYear(), a.getMonth() + k, a.getDate()) < b) k++; const p = Math.min(50, k * v.t), x = v.m * p / 100; return salida('Pagás en total', v.m + x, [['Meses o fracción', k, 'num'], ['Recargo', x], ['Porcentaje', p, 'pct']], `El recargo suma <strong>${$f(x)}</strong>.`); },
    claves: [/recargo|mora.*(dgi|impuesto)|pagar tarde/], desdeTexto: h => ({ m: primero(h) })
  });
  const TIM = [['civil', 'Certificado de estado civil', 53], ['poder', 'Poder general o especial', 106], ['ext', 'Declaración que surta efecto en el exterior', 212], ['resid', 'Residencia de extranjeros', 424], ['papel', 'Hoja de papel sellado de protocolo', 15], ['test', 'Hoja de testimonio', 23]];
  T({
    id: 'timbres-fiscales', prioridad: 19, titulo: 'Timbres fiscales 2027', corto: 'Cuánto cuesta el timbre de cada trámite.',
    desc: 'Mirá cuánto cuesta el timbre fiscal de los trámites más comunes en 2027 y sumá varios.',
    fuentes: [F.dgi, { t: 'Consortium Legal: cómo se actualizan los timbres', url: 'https://consortiumlegal.com/2024/01/11/actualizacion-de-las-tarifas-del-impuesto-de-timbres-fiscales-en-nicaragua/' }], ayuda: 'Los montos se actualizan cada enero. Los de 2027 salen de la nota de prensa sobre el nuevo acuerdo de Hacienda. Es solo el timbre: el trámite puede tener otro costo.', campos: [op('t', 'Trámite', 'civil', TIM.map(x => [x[0], x[1]])), num('q', 'Cantidad', 1)],
    calcular(v) { const x = TIM.find(x => x[0] === v.t), q = entero(v.q) || 1; return salida('Timbres', x[2] * q, [['Cada uno', x[2]], ['Cantidad', q, 'num']], `${x[1]}: <strong>${$f(x[2])}</strong> cada uno.`, { ranking: { titulo: 'Timbres de 2027', filas: TIM.map(x => ({ id: x[0], l: x[1], v: x[2] })), actual: v.t } }); },
    claves: [/timbre/]
  });
  T({
    id: 'dietas-y-no-residentes', prioridad: 27, titulo: 'IR de dietas y de no residentes', corto: 'Retención definitiva por tipo de pago.',
    desc: 'Mirá cuánto se retiene de una dieta de junta directiva o del pago a una persona que no reside en Nicaragua.',
    fuentes: [F.ir], ayuda: 'Las dietas pagan 25%, o 12.5% cuando la reunión es virtual. A las personas no residentes se les retiene 20% por su trabajo. Son retenciones definitivas: no entran en la tabla del IR.', campos: [din('m', 'Pago', 15000), op('t', 'Tipo', '25', [['25', 'Dieta, reunión presencial'], ['12.5', 'Dieta, reunión virtual'], ['20', 'Trabajo de una persona no residente']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el pago.'); const r = v.m * v.t / 100; return salida('Se retiene', r, [['Porcentaje', +v.t, 'pct'], ['Se recibe', v.m - r]], `Quedan <strong>${$f(v.m - r)}</strong>.`); },
    claves: [/dieta.*(junta|directiva)|no residente/], desdeTexto: h => ({ m: primero(h) })
  });
  T({
    id: 'indemnizacion-ir', prioridad: 26, titulo: '¿La liquidación paga IR?', corto: 'Qué parte está exenta.',
    desc: 'Mirá qué parte de tu liquidación no paga impuesto y cuánto te retienen por el resto.',
    fuentes: [F.ir, F.codigo], ayuda: 'El aguinaldo y la indemnización de ley, hasta cinco meses, no pagan IR. Lo que la empresa dé por encima también está exento hasta C$500,000; el resto paga 15%. Las vacaciones sí cuentan como salario. Algunas guías citan un tope mayor: confirmalo si tu caso está cerca.', campos: [din('s', 'Salario por mes', 40000), din('i', 'Indemnización que te pagan', 900000)],
    calcular(v) { if (!(v.s > 0 && v.i > 0)) return error('Completá los dos montos.'); const l = Math.min(v.i, v.s * 5), e = v.i - l, g = pos(e - 500000), x = g * 0.15; return salida('IR sobre la indemnización', x, [['Exento por ley', l], ['Excedente exento', e - g], ['Paga 15%', g], ['Recibís', v.i - x]], x ? `Te retienen <strong>${$f(x)}</strong>.` : 'Toda la indemnización queda <strong>libre de IR</strong>.'); },
    claves: [/(liquidacion|indemnizacion).*(impuesto|\bir\b)/], desdeTexto: h => ({ i: primero(h) })
  });
  const CAL = [['Matrícula municipal', [[1, 31]]], ['Declaración anual de IR', [[2, 28]]], ['IBI, primera mitad', [[3, 31]]], ['IBI, segunda mitad', [[6, 30]]], ['Sticker de rodamiento', [[3, 31]]], ['IVA y anticipo de IR', null, 15], ['Cuota fija', null, 15], ['Impuesto municipal sobre ingresos', null, 15]];
  T({
    id: 'calendario-tributario', prioridad: 14, titulo: 'Calendario de impuestos de Nicaragua', tituloCorto: 'Calendario de impuestos', corto: 'Cuánto falta para cada vencimiento.',
    desc: 'Elegí un impuesto y mirá la próxima fecha de pago y cuántos días te quedan.',
    fuentes: [F.dgi, F.municipal], ayuda: 'Son las fechas generales. Si caen en fin de semana o feriado, la DGI suele pasarlas al siguiente día hábil: revisá su calendario del mes. Cada alcaldía puede tener avisos propios.', campos: [op('t', 'Impuesto', '5', CAL.map((x, i) => [String(i), x[0]]))],
    calcular(v) { const h = new Date(); h.setHours(0, 0, 0, 0); const x = CAL[+v.t], c = []; for (let k = 0; k < 14; k++) { const y = h.getFullYear(), m = h.getMonth() + k; if (x[1]) x[1].forEach(([a, b]) => { if ((m % 12) + 1 === a) c.push(new Date(y + Math.floor(m / 12), a - 1, b)); }); else c.push(new Date(y, m, x[2])); } const p = c.find(d => d >= h); return salida('Próxima fecha', fecha(p), [['Faltan', dias(h, p), 'num', 'días'], ['Se paga', x[1] ? 'Una vez por año' : 'Todos los meses', 'texto']], `${x[0]}: hasta el <strong>${fecha(p)}</strong>.`, { f: 'texto' }); },
    claves: [/calendario.*(impuest|tribut)|cuando vence/]
  });
})();
