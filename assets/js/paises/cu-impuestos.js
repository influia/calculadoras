/* Cuba: impuestos personales, casa, vehículo y aduana */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util, A = U.aduana;
  const { $f, n, usd, D, F, entero, pos, porTramos, renta, neto, parse, fecha, error, salida, R, din, pct, dt, num, dol, op, siNo, tasa, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const NUEVA = 'La ley se aprobó el 18 de diciembre de 2026 y rige desde el 1 de enero de 2027. Al cierre de esta página faltaba su publicación completa en la Gaceta Oficial: confirma los montos en la ONAT.';

  I({
    id: 'ahorro-impuestos-2027', prioridad: 13, titulo: 'Cuánto menos impuesto pagas por tu salario en 2027', tituloCorto: 'Tu impuesto en 2027', corto: 'El mínimo exento sube a 6,900 pesos.',
    desc: 'Compara el impuesto sobre tu salario con las reglas de 2026 y con el nuevo mínimo exento de 2027.',
    fuentes: [F.reformaT, F.reforma, F.renta], ayuda: `El mínimo que no paga impuesto pasa de 3,260 a 6,900 pesos por mes. Hasta 6,900 la cuenta es exacta. Por encima usamos los porcentajes de 2026, porque los tramos nuevos no se publicaron completos: el ahorro real puede ser mayor. La contribución a la seguridad social no cambia. ${NUEVA}`,
    campos: [din('s', 'Salario por mes', 7354)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); const a = renta(v.s, 2026), b = renta(v.s, 2027); return salida('Ahorras por mes', a - b, [['Impuesto en 2026', a], ['Impuesto en 2027', b], ['En el año', (a - b) * 12], ['Cobras por mes en 2027', neto(v.s).t]], b ? `Pagas al menos <strong>${$f(a - b)}</strong> menos cada mes.` : 'Desde enero no pagas este impuesto por tu salario.'); },
    claves: [/impuesto.*(salari|sueldo|2027)|minimo exento|ingresos personales/], desdeTexto: h => ({ s: h.montos.find(x => x !== 2027 && x !== 2026) })
  });

  I({
    id: 'declaracion-anual', prioridad: 13, titulo: 'Impuesto anual sobre ingresos personales 2027', tituloCorto: 'Impuesto anual 2027', corto: 'Para cuentapropistas y otros ingresos.',
    desc: 'Calcula el impuesto anual sobre tus ingresos con la escala aprobada para 2027 y lo que te falta pagar o te devuelven.',
    fuentes: [F.reforma, F.reformaT, F.noEstatal], ayuda: `No pagas por los primeros 82,800 pesos del año. Lo que sigue paga por tramos, de 5% a 45%. Se cuenta la ganancia: ingresos menos gastos aceptados. Esta escala sirve para los ingresos de 2027. Los de 2026 se declaran con la escala anterior, que no calculamos aquí. ${NUEVA}`,
    campos: [din('i', 'Ingresos del año', 900000), din('g', 'Gastos aceptados e impuestos pagados', 500000), din('a', 'Adelantos que ya pagaste', 10000)],
    calcular(v) { if (!(v.i > 0)) return error('Escribe tus ingresos del año.'); const b = pos(v.i - pos(v.g)), x = porTramos(b, D.rentaAnual), d = x - pos(v.a); return salida(d >= 0 ? 'Te falta pagar' : 'Pagaste de más', Math.abs(d), [['Ganancia del año', b], ['Impuesto', x], ['Adelantos', pos(v.a)], ['Parte de tu ganancia que se va', b ? x / b * 100 : 0, 'pct']], x ? `Por una ganancia de ${$f(b)} el impuesto es <strong>${$f(x)}</strong>.` : 'Con esa ganancia no pagas este impuesto.'); },
    claves: [/declaracion|impuesto anual|onat/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'descuento-pronto-pago', prioridad: 14, titulo: 'Descuento por pagar temprano la declaración', tituloCorto: 'Descuento por pronto pago', corto: '5% menos hasta el 28 de febrero.',
    desc: 'Calcula cuánto te descuentan si pagas la declaración anual antes del 28 de febrero y por un canal electrónico.',
    fuentes: [F.presupuesto, F.reforma], ayuda: 'La declaración de los ingresos del año anterior se presenta hasta el 30 de abril. Si pagas hasta el 28 de febrero tienes 5% de descuento, y 3% más si pagas por Transfermóvil, EnZona u otra vía electrónica.',
    campos: [din('m', 'Impuesto a pagar', 20000), dt('d', 'Lo pagas el', '2027-02-20'), siNo('e', '¿Pagas por vía electrónica?', 'si')],
    calcular(v) { const d = parse(v.d); if (!(v.m > 0) || !d) return error('Completa el monto y la fecha.'); const t = d.getMonth() < 2, p = (t ? 5 : 0) + (v.e === 'si' ? 3 : 0), x = v.m * p / 100; return salida('Pagas', v.m - x, [['Descuento', p, 'pct'], ['Ahorras', x], ['Último día con 5%', fecha(new Date(d.getFullYear(), 1, 28)), 'texto'], ['Último día para declarar', fecha(new Date(d.getFullYear(), 3, 30)), 'texto']], [x ? `Te ahorras <strong>${$f(x)}</strong>.` : 'En esa fecha ya no hay descuento.', d > new Date(d.getFullYear(), 3, 30) ? 'Es después del 30 de abril: puede haber recargo.' : '']); },
    claves: [/pronto pago|descuento.*(impuesto|declaracion)/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'impuesto-transporte-terrestre', prioridad: 14, titulo: 'Impuesto de transporte terrestre 2027', tituloCorto: 'Impuesto de vehículos', corto: 'Cuánto pagas por tu carro o tu moto.',
    desc: 'Calcula el impuesto anual por tu carro, moto o camión en 2027, con los descuentos por pagar temprano y por ser eléctrico.',
    fuentes: [F.reforma, F.noEstatal], ayuda: `Los montos suben mucho en 2027: por un carro se pagaban 260 pesos en 2026. Los eléctricos tienen 20% de descuento. Pagando hasta el 28 de febrero hay 5% y por vía electrónica 3%. Se puede pagar hasta el 30 de septiembre. Sumamos los descuentos: la ONAT puede aplicarlos uno sobre otro. ${NUEVA}`,
    campos: [op('q', 'Vehículo', 'auto', Object.entries(D.transporte).map(([k, x]) => [k, x[0]])), siNo('e', '¿Es eléctrico?', 'no'), siNo('t', '¿Pagas hasta el 28 de febrero?', 'si'), siNo('d', '¿Pagas por vía electrónica?', 'si')],
    calcular(v) { const x = D.transporte[v.q][1], p = (v.e === 'si' ? 20 : 0) + (v.t === 'si' ? 5 : 0) + (v.d === 'si' ? 3 : 0); return salida('Pagas en 2027', x * (1 - p / 100), [['Monto completo', x], ['Descuentos', p, 'pct'], p && ['Ahorras', x * p / 100], v.q === 'auto' && ['En 2026 era', 260], v.q === 'moto' && ['En 2026 era', 110]], `El impuesto queda en <strong>${$f(x * (1 - p / 100))}</strong> por todo el año.`); },
    claves: [/(impuesto|transporte).*(carro|moto|vehiculo|auto|terrestre)/], desdeTexto: h => ({ q: /moto/.test(h.texto) ? 'moto' : undefined })
  });

  I({
    id: 'impuestos-venta-casa', prioridad: 13, titulo: 'Impuestos y gastos al comprar o vender una casa', tituloCorto: 'Comprar o vender casa', corto: 'Lo que paga cada parte.',
    desc: 'Calcula el impuesto del vendedor, el del comprador y los gastos de una compraventa de vivienda en Cuba.',
    fuentes: [F.casa, F.reforma], ayuda: 'El vendedor paga 4% del precio declarado, que no puede ser menor que el valor de referencia. Si es la segunda venta del mismo año, en 2026 era 8%. El comprador paga 4% del valor de referencia de la vivienda. Se suman el notario y el Registro de la Propiedad. Las reglas de 2027 pueden cambiar detalles.',
    campos: [din('p', 'Precio declarado', 3000000), din('r', 'Valor de referencia de la vivienda', 1500000), siNo('s', '¿Es la segunda casa que vende en el año?', 'no'), din('g', 'Notario, registro y otros gastos', 6000)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const b = Math.max(v.p, pos(v.r)), x = b * (v.s === 'si' ? 0.08 : 0.04), c = pos(v.r) * 0.04; return salida('Entre los dos pagan', x + c + pos(v.g), [['El vendedor', x], ['El comprador', c], ['Gastos', pos(v.g)], ['Al vendedor le quedan', v.p - x]], [`El vendedor paga <strong>${$f(x)}</strong> y el comprador, <strong>${$f(c)}</strong>.`, v.p < pos(v.r) ? 'El precio es menor que el valor de referencia, así que se usa ese valor.' : ''], { barra: [['Vendedor', x, COR.a], ['Comprador', c, COR.d], ['Gastos', pos(v.g), COR.c]] }); },
    claves: [/(vend|compr).*(casa|vivienda|apartamento)|impuesto.*(casa|vivienda)/], desdeTexto: h => ({ p: primero(h) })
  });

  I({
    id: 'aduana-equipaje', prioridad: 15, titulo: 'Aduana de Cuba: cuánto pago por mi equipaje', tituloCorto: 'Aduana del equipaje', corto: 'Residentes y visitantes, hasta 1,000 dólares.',
    desc: 'Calcula cuánto se paga en la Aduana de Cuba por lo que llevas en tu maleta, si resides en el país o vienes de visita.',
    fuentes: [F.aduanaEquipaje, F.aduanaLista, F.aduanaNueva], ayuda: 'Los primeros 50.99 dólares no pagan. En su primera entrada del año, quien reside en Cuba paga 4% hasta 500.99 dólares y 8% de ahí a 1,000. Los demás pagan 100% y 200%. Suena enorme, pero se cobra en pesos a 24 por dólar, muy por debajo del precio real. Los alimentos, el aseo y las medicinas van sin límite y sin pagar si están en bultos separados. Lo que pasa de 1,000 dólares paga como comercial, en dólares.',
    campos: [dol('v', 'Valor de lo que paga', 300), op('q', 'Quién eres', 'n', [['n', 'No resido en Cuba, o ya importé este año'], ['r', 'Resido en Cuba y es mi primera vez en el año']]), num('m', 'Ropa, calzado y otras misceláneas', 0, 'kg', 'Cada kilo cuenta 10 dólares.'), tasa('k', 'Precio real del dólar')],
    calcular(v) { const x = pos(v.v) + pos(v.m) * A.kg; if (!(x > 0 && v.k > 0)) return error('Escribe el valor y el precio del dólar.'); const r = A.equipaje(x, v.q === 'r'); return salida('Pagas en pesos', r.cup, [['Valor que se cuenta', usd(x), 'texto'], ['Al precio real del dólar son', usd(r.cup / v.k), 'texto'], r.sobra && ['Se pasa del límite por', usd(r.sobra), 'texto'], r.sobra && ['Por ese exceso, en dólares', usd(r.imp + r.serv), 'texto']], [r.cup ? `Son <strong>${$f(r.cup)}</strong>, unos ${usd(r.cup / v.k)} de los reales.` : 'No llega al mínimo: no pagas nada.', r.sobra ? 'Si no quieres pagar el exceso, puedes pedir que se reembarque.' : '']); },
    claves: [/aduana|equipaje|maleta/], desdeTexto: h => ({ v: primero(h), q: /resid/.test(h.texto) && !/no resid/.test(h.texto) ? 'r' : undefined })
  });

  I({
    id: 'aduana-envio', prioridad: 16, titulo: 'Aduana de Cuba: cuánto pago por un paquete', tituloCorto: 'Aduana de un envío', corto: '30% de lo que pase de 30 dólares.',
    desc: 'Calcula el arancel de un paquete enviado a Cuba, por peso o por valor, y lo que cuesta de verdad en dólares.',
    fuentes: [F.aduanaEnvios, F.aduanaTabla, F.aduanaNueva], ayuda: 'Cada paquete tiene libres 30 dólares, o 3 kilos. Por el resto se paga 30%, en pesos a 24 por dólar, más 100 pesos de servicio. El máximo es de 500 dólares o 50 kilos. Un paquete solo con alimentos, aseo o medicinas no paga hasta 200 dólares o 20 kilos. La agencia cobra el envío aparte, y a veces ya incluye la Aduana.',
    campos: [num('m', 'Ropa, calzado y otras misceláneas', 10, 'kg'), dol('v', 'Equipos y otras cosas con valor propio', 0), siNo('s', '¿Es solo comida, aseo o medicinas?', 'no'), tasa('k', 'Precio real del dólar')],
    calcular(v) { const x = pos(v.v) + pos(v.m) * A.kg; if (!(x > 0 && v.k > 0)) return error('Escribe el peso o el valor.'); if (v.s === 'si' && x <= 200) return salida('Pagas de arancel', 0, [['Valor que se cuenta', usd(x), 'texto'], ['Servicio de Aduana, si te lo cobran', A.servicioEnvio]], 'Hasta 200 dólares o 20 kilos no paga, si el paquete lleva solo esos productos.'); const r = A.envio(x); return salida('Pagas en pesos', r.cup, [['Valor que se cuenta', usd(x), 'texto'], ['Arancel', r.usd * A.tasa], ['Servicio', A.servicioEnvio], ['Al precio real del dólar son', usd(r.cup / v.k), 'texto'], r.sobra && ['Se pasa del límite por', usd(r.sobra), 'texto']], [`Son <strong>${$f(r.cup)}</strong>, unos ${usd(r.cup / v.k)} de los reales.`, r.sobra ? 'Pasa el máximo de 500 dólares por paquete: divídelo en dos envíos.' : '', v.s === 'si' ? 'Pasa de 200 dólares o 20 kilos, así que paga como un paquete común.' : '']); },
    claves: [/paquete|envio.*(cuba|aduana)|aduana.*(envio|paquete)/], desdeTexto: h => ({ v: primero(h) })
  });

  I({
    id: 'aduana-exceso', prioridad: 14, titulo: 'Cuánto pago si llevo más de 1,000 dólares a Cuba', tituloCorto: 'Exceso en la Aduana', corto: 'El régimen comercial de octubre de 2026.',
    desc: 'Calcula lo que se paga en dólares por las cosas que pasan el límite personal, con las normas del 12 de octubre de 2026.',
    fuentes: [F.aduanaNueva, F.aduanaTabla], ayuda: 'Lo que pasa los límites se puede importar como comercial. Paga en dólares: 15% hasta 2,000, 20% hasta 4,000, 25% hasta 6,000 y 30% de ahí en adelante, más un servicio de 2 a 50 dólares. No vale para cosas prohibidas o que piden permiso. En los envíos por paquete es 30% parejo.',
    campos: [dol('v', 'Valor del exceso', 3000), op('q', 'Cómo entra', 'e', [['e', 'Con el pasajero'], ['p', 'Por envío']])],
    calcular(v) { if (!(v.v > 0)) return error('Escribe el valor del exceso.'); const r = A.exceso(v.v), i = v.q === 'p' ? v.v * 0.3 : r.imp; return salida('Pagas, como máximo', usd(i + r.serv), [['Impuesto', usd(i), 'texto'], ['Servicio de Aduana', usd(r.serv), 'texto'], ['Sobre el valor', (i + r.serv) / v.v * 100, 'pct']], `Por ${usd(v.v)} de exceso son hasta <strong>${usd(i + r.serv)}</strong>, en dólares.`, { f: 'texto' }); },
    claves: [/exceso|comercial.*aduana|mas de 1,?000 dolares/], desdeTexto: h => ({ v: primero(h) })
  });
})();
