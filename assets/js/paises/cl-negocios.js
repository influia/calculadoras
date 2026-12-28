/* Chile: negocios y pymes. Cifras en cl.js. */
(function () {
  'use strict';
  const { $f, n, D, F, global, entero, pos, error, salida, R, din, pct, num, op, siNo, COR, m0 } = window.Calc.paises.cl.util;
  const N = d => R(Object.assign({ cat: 'negocios', prioridad: 5 }, d));

  N({ id: 'iva-mensual', prioridad: 2, titulo: 'IVA del mes', corto: 'Débito menos crédito', desc: 'Cuánto IVA pagas en el F29 según tus ventas y tus compras.', fuentes: [{ t: 'SII: formulario 29', url: 'https://www.sii.cl/portales/mipyme/f29/' }],
    ayuda: ['El débito es el IVA de tus ventas y el crédito, el de tus compras con factura. Las boletas de compra no dan crédito.', 'Con factura electrónica y pago en línea vence el día 20. En los demás casos, el 12.'],
    campos: [din('ven', 'Ventas del mes con IVA', 6000000), din('com', 'Compras con factura, con IVA', 3500000), din('rem', 'Remanente del mes anterior', 0), pct('ppm', 'Tu tasa de PPM', 0.125, 'Pro Pyme: 0,125% o 0,25%.')],
    calcular(v) { const net = v.ven / 1.19, d = net * 0.19, c = v.com / 1.19 * 0.19 + pos(v.rem), i = d - c, p = net * pos(v.ppm) / 100; return salida(i >= 0 ? 'Total a pagar en el F29' : 'Solo pagas el PPM', Math.max(0, i) + p, [['IVA de tus ventas', d], ['IVA de tus compras y remanente', c], i >= 0 ? ['IVA a pagar', i] : ['Remanente para el próximo mes', -i], ['PPM', p]], i >= 0 ? `Aparta ${n(i / (v.ven || 1) * 100, 1)}% de lo que vendes para no quedar corto en el pago.` : 'Compraste con más IVA del que vendiste: la diferencia te sirve el próximo mes.'); },
    claves: [/iva (del mes|mensual|a pagar)/, /d[eé]bito fiscal/, /formulario 29/], desdeTexto: h => m0(h) && { ven: m0(h) } });

  N({ id: 'ppm', prioridad: 4, titulo: 'PPM: pagos provisionales', corto: 'Anticipo del impuesto', desc: 'Cuánto anticipas cada mes y si te alcanza para el impuesto del año.', fuentes: [F.ley],
    ayuda: ['En el régimen Pro Pyme la tasa es de 0,125% de los ingresos netos si vendes hasta 50.000 UF al año, y 0,25% si vendes más, mientras dure la rebaja. El primer año de actividad también es 0,125%.'],
    campos: [din('ven', 'Ventas netas del mes', 5000000), pct('tasa', 'Tasa de PPM', 0.125), pct('mar', 'Utilidad sobre tus ventas', 15), op('reg', 'Impuesto de tu empresa', '12.5', [['12.5', 'Pro Pyme (12,5%)'], ['27', 'General (27%)']])],
    calcular(v) { const p = v.ven * pos(v.tasa) / 100, i = v.ven * 12 * pos(v.mar) / 100 * +v.reg / 100; return salida('PPM del mes', p, [['PPM en el año', p * 12], ['Impuesto estimado del año', i], ['Te faltaría en abril', Math.max(0, i - p * 12)]], `Guarda unos ${$f(Math.max(0, i - p * 12) / 12)} al mes para el impuesto de abril.`); },
    claves: [/\bppm\b/, /pagos? provisional/], desdeTexto: h => m0(h) && { ven: m0(h) } });

  N({ id: 'comision-tarjetas', prioridad: 2, titulo: 'Comisión por cobrar con tarjeta', corto: 'Transbank, Mercado Pago, SumUp', desc: 'Cuánto te descuenta la máquina y cuánto recibes.', fuentes: [{ t: 'Diario Financiero: comisiones de las máquinas de pago', url: 'https://www.df.cl/mercados/banca-fintech/con-tarifas-que-superan-los-10-000-las-comisiones-y-valores-en-el' }],
    ayuda: ['Las tarifas publicadas en octubre de 2026 iban de 1,3% a 2,9% más IVA según el proveedor y la tarjeta. Cambian por rubro y volumen: escribe la de tu contrato.', 'El IVA de la comisión lo recuperas como crédito si tienes giro con IVA.'],
    campos: [din('venta', 'Venta', 50000), pct('com', 'Comisión sin IVA', 1.49), din('fijo', 'Cargo fijo por venta', 0), num('mes', 'Ventas con tarjeta al mes', 200, 'ventas')],
    calcular(v) { const c = (v.venta * v.com / 100 + pos(v.fijo)) * 1.19; return salida('Recibes', v.venta - c, [['Comisión con IVA', c], ['Costo real de la venta', c / (v.venta || 1) * 100, 'pct'], ['Comisiones del mes', c * pos(v.mes)], ['Precio para recibir el total', (v.venta + pos(v.fijo) * 1.19) / (1 - v.com * 1.19 / 100)]], `De cada venta se van ${$f(c)}. Los contratos suelen prohibir el recargo por pagar con tarjeta: considera este costo en tus precios.`); },
    claves: [/transbank|sumup|mercado pago|getnet|klap/, /comisi[oó]n.*tarjeta/], desdeTexto: h => m0(h) && { venta: m0(h) } });

  N({ id: 'patente-municipal', prioridad: 5, titulo: 'Patente municipal', corto: 'Según tu capital', desc: 'La patente comercial que pagas a la municipalidad cada semestre.', fuentes: [{ t: 'Ley de Rentas Municipales (DL 3.063), artículo 24', url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967' }, F.utm],
    ayuda: ['Cada municipalidad fija una tasa entre 2,5 y 5 por mil del capital propio. El mínimo es 1 UTM y el máximo 8.000 UTM al año. Se paga en enero y julio.', 'No incluye el derecho de aseo ni publicidad.'],
    campos: [din('cap', 'Capital propio tributario', 20000000), num('tasa', 'Tasa de tu comuna', 5, 'por mil', 'La mayoría cobra 5 por mil.')],
    calcular(v) { const t = Math.min(5, Math.max(2.5, v.tasa || 5)), p = Math.min(8000 * D.utm, Math.max(D.utm, v.cap * t / 1000)); return salida('Patente al año', p, [['Cada semestre', p / 2], ['Tasa aplicada', t, 'num', 'por mil']], v.cap * t / 1000 < D.utm ? 'Con ese capital pagas el mínimo: 1 UTM al año.' : `Con una tasa de 2,5 por mil pagarías ${$f(Math.max(D.utm, v.cap * 0.0025))}.`); },
    claves: [/patente (municipal|comercial)/], desdeTexto: h => m0(h) && { cap: m0(h) } });

  N({ id: 'pro-pyme-o-transparente', prioridad: 5, titulo: '¿Pro Pyme o transparente?', corto: 'Elegir régimen', desc: 'Compara el impuesto de los dos regímenes para pymes.', fuentes: [F.ley, F.igc],
    ayuda: ['En el Pro Pyme General la empresa paga 12,5% y el dueño tributa solo por lo que retira. En el Transparente la empresa no paga y el dueño suma toda la utilidad a sus rentas, la retire o no.', 'La comparación supone un solo dueño.'],
    campos: [din('ut', 'Utilidad del año', 25000000), din('ret', 'Cuánto retirarás', 12000000), din('otras', 'Tus otras rentas del año', 6000000)],
    calcular(v) { const u = pos(v.ut), emp = u * 0.125, r = Math.min(pos(v.ret), u - emp), c = r * 0.125 / 0.875, gen = emp + global(v.otras + r + c) - global(v.otras) - c, tr = global(v.otras + u) - global(v.otras); return salida(gen <= tr ? 'Conviene el Pro Pyme General' : 'Conviene el Transparente', Math.abs(gen - tr), [['Impuesto total con Pro Pyme General', gen], ['Impuesto total con Transparente', tr]], gen <= tr ? 'Rinde más si dejas buena parte de la utilidad dentro de la empresa. Lo que quede pagará impuesto cuando lo retires.' : 'Con tus ingresos, tu tasa personal es menor que el 12,5% que pagaría la empresa.'); },
    claves: [/pro ?pyme/, /transparente/, /r[eé]gimen tributario/] });

  N({ id: 'pago-30-dias', prioridad: 6, titulo: 'Factura impaga: interés por atraso', corto: 'Ley de pago a 30 días', desc: 'Cuánto puedes cobrar si te pagan una factura tarde.', fuentes: [{ t: 'Ley 21.131 de pago a 30 días', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127890' }, F.tmc],
    ayuda: [`El deudor paga interés corriente desde el primer día de atraso y una comisión fija de 1%. La tasa sugerida, ${n(D.tmc.corr)}% anual, es la publicada en octubre de 2026 para operaciones de 200 a 5.000 UF. Cambia cada mes.`],
    campos: [din('fac', 'Total de la factura', 2000000), num('dias', 'Días de atraso', 40, 'días', 'Desde el vencimiento.'), pct('tasa', 'Interés corriente anual', D.tmc.corr)],
    calcular(v) { const i = v.fac * v.tasa / 100 / 360 * pos(v.dias), c = pos(v.dias) ? v.fac * 0.01 : 0; return salida('Puedes cobrar', v.fac + i + c, [['Factura', v.fac], ['Intereses', i], ['Comisión de 1%', c]], `Son ${$f(i + c)} más. Cada día de espera suma ${$f(v.fac * v.tasa / 100 / 360)}.`); },
    claves: [/factura.*(impaga|atras|vencid)/, /pago a 30/], desdeTexto: h => m0(h) && { fac: m0(h) } });

  N({ id: 'ganancia-conductor-apps', prioridad: 4, titulo: 'Ganancia de conductores y repartidores', corto: 'Uber, DiDi, Cabify, PedidosYa', desc: 'Cuánto te queda por hora después de los gastos y la retención.', fuentes: [F.honor],
    ayuda: ['Incluye bencina, un costo por kilómetro de desgaste y la retención de honorarios si emites boleta. Escribe tus propios números de una semana normal.'],
    campos: [din('ing', 'Lo que te paga la app en la semana', 350000), num('km', 'Kilómetros en la semana', 900, 'km'), num('rend', 'Rendimiento del auto', 14, 'km por litro'), din('benc', 'Precio de la bencina', D.bencina[93]), din('desg', 'Desgaste por kilómetro', 60, 'Neumáticos, aceite, mantención y pérdida de valor.'), num('horas', 'Horas conectadas', 45, 'horas'), pct('ret', 'Retención de honorarios', 16)],
    calcular(v) { if (!(v.rend > 0)) return error('Escribe cuántos kilómetros rinde tu auto por litro.'); const b = v.km / v.rend * v.benc, d = v.km * v.desg, r = v.ing * pos(v.ret) / 100, g = v.ing - b - d; return salida('Te queda por semana', g, [['Bencina', b], ['Desgaste', d], ['Ganancia por hora', g / (v.horas || 1)], ['Al mes (4,3 semanas)', g * 4.3], ['Retención, que vuelve o cubre cotizaciones', r]], `Los gastos se llevan ${n((b + d) / (v.ing || 1) * 100, 0)}% de lo que cobras. ${g / (v.horas || 1) < D.imm * 7 / (30 * 42) ? 'Por hora queda menos que el sueldo mínimo.' : 'Por hora queda más que el sueldo mínimo.'}`, { barra: [['Te queda', Math.max(0, g), COR.a], ['Bencina', b, COR.b], ['Desgaste', d, COR.c]] }); },
    claves: [/uber|didi|cabify|pedidosya|rappi/, /conductor|repartidor/] });

  N({ id: 'precio-venta-neto', prioridad: 6, titulo: 'Precio de venta con IVA y margen', corto: 'Cuánto cobrar', desc: 'El precio final para ganar el margen que quieres, con IVA y comisión.', fuentes: [{ t: 'Ley sobre Impuesto a las Ventas y Servicios (DL 825)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=6369' }],
    ayuda: ['El margen se calcula sobre el precio neto de venta, no sobre el costo. Un margen de 40% no es lo mismo que recargar 40% al costo.'],
    campos: [din('costo', 'Costo neto del producto', 8000), pct('mar', 'Margen sobre el precio neto', 35), pct('com', 'Comisión de tarjeta con IVA', 1.8)],
    calcular(v) { const m = pos(v.mar) / 100, k = pos(v.com) / 100; if (m + k * 1.19 >= 1) return error('El margen y la comisión no pueden sumar 100% o más.'); const net = v.costo / (1 - m - k * 1.19), p = net * 1.19; return salida('Precio al público', p, [['Precio neto', net], ['IVA', net * 0.19], ['Comisión de tarjeta', p * k], ['Tu ganancia', net - v.costo - p * k]], `Ganas ${$f(net - v.costo - p * k)} por unidad. Un precio redondeado cercano sería ${$f(Math.ceil(p / 100) * 100 - 10)}.`); },
    claves: [/precio de venta/, /margen/], desdeTexto: h => m0(h) && { costo: m0(h) } });

  N({ id: 'boleta-terceros', prioridad: 7, titulo: 'Boleta de terceros', corto: 'Si pagas a alguien sin boleta', desc: 'Cuánto retienes y pagas al SII cuando emites la boleta por otro.', fuentes: [F.honor],
    ayuda: ['Si contratas un servicio a una persona que no puede emitir boleta, la empresa emite una boleta de prestación de servicios de terceros, retiene el porcentaje del año y lo paga en el F29.'],
    campos: [din('acordado', 'Monto acordado', 200000), op('modo', 'Ese monto es', 'liq', [['liq', 'Lo que recibe la persona'], ['bruto', 'El bruto']]), op('ano', 'Año', '2027', [['2026', '2026 (15,25%)'], ['2027', '2027 (16%)'], ['2028', '2028 (17%)']])],
    calcular(v) { const t = D.retencion[v.ano] / 100, b = v.modo === 'liq' ? v.acordado / (1 - t) : v.acordado; return salida('Costo para ti', b, [['Pagas a la persona', b * (1 - t)], ['Retienes y pagas al SII', b * t]], 'El total es gasto de tu empresa. La persona puede recuperar la retención en su declaración de abril.'); },
    claves: [/terceros/] });
})();
