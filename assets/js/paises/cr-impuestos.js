/* Costa Rica: impuestos y Hacienda */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, franjas, tasaTope, ipv, parse, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'impuestos' }, d));

  T({
    id: 'iva', prioridad: 9, titulo: 'Calculadora de IVA en Costa Rica', tituloCorto: 'IVA', corto: 'Sumar o sacar el 13%, 4%, 2% o 1%.',
    desc: 'Sumá el IVA a un precio o sacalo de un total, con la tarifa general de 13% o las reducidas.',
    fuentes: [{ t: 'Hacienda: impuesto al valor agregado', url: 'https://www.hacienda.go.cr/' }], ayuda: 'La tarifa general es de 13%. Hay tarifas reducidas: 4% para servicios de salud privados y boletos de avión, 2% para medicamentos y educación privada, y 1% para la canasta básica.', campos: [din('m', 'Monto', 25000), op('q', '¿Qué querés hacer?', 's', [['s', 'Sumar el IVA'], ['r', 'El monto ya lo incluye']]), op('t', 'Tarifa', '13', [['13', '13% general'], ['4', '4% salud'], ['2', '2% medicinas'], ['1', '1% canasta']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí un monto.'); const t = +v.t / 100, b = v.q === 's' ? v.m : v.m / (1 + t), i = b * t; return salida(v.q === 's' ? 'Total con IVA' : 'Precio sin IVA', v.q === 's' ? b + i : b, [['Precio sin IVA', b], [`IVA (${v.t}%)`, i], ['Total', b + i]], `El IVA es de <strong>${$f(i)}</strong>.`); },
    claves: [/\biva\b(?!.*(mensual|declar))/], desdeTexto: h => ({ m: primero(h), q: /incluid|sacar|sin iva/.test(h.texto) ? 'r' : 's' })
  });
  T({
    id: 'renta-independiente', prioridad: 10, titulo: 'Renta de personas con actividad lucrativa 2027', tituloCorto: 'Renta de independientes', corto: 'Para profesionales y negocios propios.',
    desc: 'Calculá el impuesto de renta del año si trabajás por tu cuenta, con gastos reales o con el 25% sin comprobantes.',
    fuentes: [F.renta], ayuda: `En 2027 no se paga hasta ${$f(6278000)} de renta neta por año; después, 10%, 15%, 20% y 25% por tramos. Los profesionales que prestan servicios pueden restar 25% de sus ingresos sin comprobantes en lugar de sus gastos reales. Los créditos son de ${$f(D.hijo * 12)} por hijo y ${$f(D.conyuge * 12)} por cónyuge. Si además tenés salario, el tramo exento se reduce.`,
    campos: [din('i', 'Ingresos del año, sin IVA', 18000000), op('g', 'Gastos', 'p', [['p', '25% sin comprobantes'], ['r', 'Gastos reales']]), din('x', 'Gastos reales del año', 0), num('h', 'Hijos', 0, 'hijos'), siNo('c', '¿Crédito por cónyuge?')],
    calcular(v) { if (!(v.i > 0)) return error('Escribí tus ingresos.'); const g = v.g === 'p' ? v.i * 0.25 : pos(v.x), b = pos(v.i - g), im = franjas(b, D.rentaIndep), cr = entero(v.h) * D.hijo * 12 + (v.c === 'si' ? D.conyuge * 12 : 0), t = pos(im - cr); return salida('Renta del año', t, [['Ingresos', v.i], ['Gastos', -g], ['Renta neta', b], ['Impuesto por tramos', im], cr && ['Créditos', -Math.min(cr, im)], ['Para apartar por mes', t / 12], ['Parte de tus ingresos', t / v.i * 100, 'pct']], t ? `Pagarías <strong>${$f(t)}</strong>. Tu tramo más alto es ${tasaTope(b, D.rentaIndep)}%.` : 'Con esta renta neta no pagás impuesto, pero igual tenés que declarar.'); },
    claves: [/renta.*(independiente|profesional|lucrativ|cuenta propia)/], desdeTexto: h => ({ i: primero(h) })
  });
  T({
    id: 'renta-de-alquileres', prioridad: 16, titulo: 'Impuesto por alquilar una propiedad', corto: '12,75% de lo que cobrás.',
    desc: 'Calculá el impuesto por alquilar una casa, un apartamento o un local, y compará los dos regímenes.',
    fuentes: [{ t: 'La República: opciones de impuesto para alquileres', url: 'https://www.larepublica.net/noticia/las-dos-opciones-que-tendra-de-impuestos-si-tiene-ingresos-por-alquileres' }], ayuda: `Por la regla común se resta 15% de gastos sin comprobantes y se paga 15% del resto: 12,75% de lo cobrado. Quien tiene al menos un empleado en la Caja puede pasarse a la renta de utilidades y restar gastos reales, por cinco años como mínimo. El alquiler de vivienda está exento de IVA hasta ${$f(D.salarioBase * 1.5)} por mes.`,
    campos: [din('a', 'Alquiler por mes', 350000), num('m', 'Meses alquilados', 12, 'meses')],
    calcular(v) { if (!(v.a > 0)) return error('Escribí el alquiler.'); const x = v.a * 0.1275, m = Math.min(12, pos(v.m)), iva = v.a > D.salarioBase * 1.5; return salida('Impuesto por mes', x, [['Gasto aceptado (15%)', v.a * 0.15], ['Base', v.a * 0.85], ['Te queda por mes', v.a - x], ['Impuesto del año', x * m]], [`Pagás <strong>${$f(x)}</strong> por cada mes que cobrás.`, iva ? 'Por el monto, si es vivienda también se cobra IVA de 13%.' : '']); },
    claves: [/impuesto.*alquil|alquil.*impuesto|renta.*alquil/], desdeTexto: h => ({ a: primero(h) })
  });
  T({
    id: 'ganancia-de-capital', prioridad: 18, titulo: 'Impuesto por vender una propiedad', corto: '15% de la ganancia o 2,25% de la venta.',
    desc: 'Mirá cuánto se paga por vender un terreno o una segunda casa, y cuál de las dos opciones te conviene.',
    fuentes: [{ t: 'La Nación: vender una propiedad', url: 'https://www.nacion.com/economia/negocios/si-va-a-vender-una-propiedad-tiene-dos-caminos/DU45UIZKPZF5VOUPZJE62FLJRE/story/' }, F.capital], ayuda: 'Se paga 15% de la ganancia: precio de venta menos lo que costó, actualizado por inflación, y las mejoras. Si la propiedad ya era tuya antes del 1 de julio de 2019, en la primera venta podés elegir pagar 2,25% del precio. La casa donde vivís no paga.',
    campos: [din('p', 'Precio de venta', 60000000), din('c', 'Costo actualizado más mejoras', 45000000), siNo('a', '¿La tenías antes de julio de 2019?', 'si'), siNo('v', '¿Es la casa donde vivís?')],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el precio.'); const a = pos(v.p - pos(v.c)) * 0.15, b = v.p * 0.0225, t = v.v === 'si' ? 0 : v.a === 'si' ? Math.min(a, b) : a; return salida('Impuesto a pagar', t, [['15% de la ganancia', a], v.a === 'si' && ['2,25% de la venta', b], ['Te queda', v.p - t]], v.v === 'si' ? 'La vivienda habitual está exenta.' : v.a === 'si' ? `Te conviene <strong>${b < a ? 'el 2,25% de la venta' : 'el 15% de la ganancia'}</strong>.` : `Pagás <strong>${$f(t)}</strong>.`); },
    claves: [/vender.*(casa|propiedad|terreno|lote)|ganancias? de capital/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });
  T({
    id: 'impuesto-bienes-inmuebles', prioridad: 14, titulo: 'Impuesto de bienes inmuebles', corto: 'El 0,25% que cobra la municipalidad.',
    desc: 'Calculá cuánto pagás por año y por trimestre a la municipalidad por tu casa o terreno.',
    fuentes: [{ t: 'El Financiero: gastos de tener una casa', url: 'https://www.elfinancierocr.com/economia-y-politica/en-busca-de-casa-analice-estos-tres-o-mas-gastos/2LINWDITAFD3TJWZKFTPCMI22Y/story/' }, F.valores], ayuda: `Es 0,25% por año del valor registrado en la municipalidad. Si es tu única propiedad, a nombre de una persona, no pagás por los primeros 45 salarios base (${$f(D.salarioBase * 45)}): hay que pedirlo. Aparte están los servicios, como basura y aceras.`, campos: [din('v', 'Valor registrado', 45000000), siNo('u', '¿Es tu única propiedad?', 'si')],
    calcular(v) { if (!(v.v > 0)) return error('Escribí el valor.'); const e = v.u === 'si' ? D.salarioBase * 45 : 0, t = pos(v.v - e) * 0.0025; return salida('Impuesto del año', t, [e && ['Parte exenta', Math.min(e, v.v)], ['Base', pos(v.v - e)], ['Por trimestre', t / 4]], t ? `Pagás <strong>${$f(t)}</strong> por año.` : 'No pagás: tu única propiedad no supera el monto exento.'); },
    claves: [/bienes inmuebles|impuesto.*(municipal|territorial)/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'impuesto-casas-de-lujo', prioridad: 22, titulo: 'Impuesto solidario a casas de lujo 2027', tituloCorto: 'Impuesto solidario', corto: 'Desde ₡144 millones de construcción.',
    desc: 'Mirá si tu casa paga el impuesto solidario de 2027 y cuánto, según el valor de la construcción y del terreno.',
    fuentes: [F.valores, { t: 'Siempre al Día: impuesto solidario 2027', url: 'https://siemprealdia.co/costa-rica/impuestos/impuesto-solidario-2027-costa-rica/' }], ayuda: `Lo pagan las viviendas cuya construcción vale más de ${$f(D.solidario.exento)}. Si se supera ese monto, se suma el terreno y se aplica la escala de 0,25% a 0,55% por tramos. Se declara y paga hasta el 15 de enero de 2027.`, campos: [din('c', 'Valor de la construcción', 160000000), din('t', 'Valor del terreno', 80000000)],
    calcular(v) { if (!(v.c > 0)) return error('Escribí el valor de la construcción.'); const s = v.c > D.solidario.exento, b = v.c + pos(v.t), t = s ? franjas(b, D.solidario.tramos) : 0; return salida('Impuesto del año', t, [['Construcción y terreno', b], ['Límite de la construcción', D.solidario.exento]], s ? `Pagás <strong>${$f(t)}</strong> hasta el 15 de enero de 2027.` : 'La construcción no supera el monto exento: no pagás.'); },
    claves: [/casas? de lujo|impuesto solidario/], desdeTexto: h => ({ c: primero(h) })
  });
  T({
    id: 'marchamo', prioridad: 8, titulo: 'Calculadora de marchamo 2027', corto: 'Según el valor fiscal de tu carro o moto.',
    desc: 'Estimá tu marchamo con el valor fiscal: impuesto a la propiedad, seguro obligatorio y los demás rubros.',
    fuentes: [F.marchamo, F.soa, { t: 'La Nación: costo promedio del marchamo 2027', url: 'https://www.nacion.com/economia/asi-variara-el-costo-promedio-del-marchamo-2027/SL35HHZMU5EGNH5CCIYFIR4C4E/story/' }], ayuda: `El impuesto a la propiedad es la parte más grande: ${$f(D.marchamo.minimo)} hasta ${$f(220000)} de valor fiscal y después entre 0,6% y 3,5% por tramos. El seguro obligatorio de 2027 es de ${$f(D.marchamo.soaAuto)} para carros y ${$f(D.marchamo.soaMoto)} para motos. Los demás rubros son el promedio de 2027. Los tramos son los de 2026: con los ejemplos publicados para 2027 la diferencia es de menos de ₡100. No incluye multas ni parquímetros. El monto exacto está en la página del INS, con tu placa.`,
    campos: [op('t', 'Vehículo', 'a', [['a', 'Carro particular'], ['m', 'Moto']]), din('v', 'Valor fiscal', 5000000, 'Está en la consulta de Hacienda, con tu placa.')],
    calcular(v) { if (!(v.v > 0)) return error('Escribí el valor fiscal.'); const M = D.marchamo, i = ipv(v.v), m = v.t === 'm', s = m ? M.soaMoto : M.soaAuto, o = m ? M.otrosMoto : M.otros, t = i + s + o; return salida('Marchamo estimado', t, [['Impuesto a la propiedad', i], ['Seguro obligatorio', s], ['Otros rubros, promedio', o], ['Para ahorrar por mes', t / 12]], `Pagarías cerca de <strong>${$f(t)}</strong>. Se paga hasta el 31 de diciembre.`, { barra: [['Impuesto', i, COR.b], ['Seguro', s, COR.a], ['Otros', o, COR.c]] }); },
    claves: [/marchamo|derecho de circulacion/], desdeTexto: h => ({ v: primero(h), t: /moto/.test(h.texto) ? 'm' : 'a' })
  });
  T({
    id: 'impuesto-personas-juridicas', prioridad: 17, titulo: 'Impuesto a las personas jurídicas 2027', tituloCorto: 'Personas jurídicas', corto: 'Lo que paga una sociedad cada año.',
    desc: 'Mirá cuánto paga tu sociedad en 2027 según esté inactiva o según sus ingresos del año anterior.',
    fuentes: [{ t: 'Siempre al Día: impuesto a las personas jurídicas 2027', url: 'https://siemprealdia.co/costa-rica/impuestos/impuesto-a-las-personas-juridicas/' }], ayuda: `Se calcula sobre el salario base de ${$f(D.salarioBase)}: 15% si está inactiva, 25% con ingresos menores a 120 salarios base, 30% hasta 280 y 50% desde ahí. En 2027 se paga hasta el lunes 1 de febrero, porque el 31 de enero es domingo.`, campos: [siNo('i', '¿Está inactiva?', 'si'), din('v', 'Ingresos brutos del año', 0)],
    calcular(v) { const s = D.salarioBase, x = pos(v.v), p = v.i === 'si' ? 15 : x < 120 * s ? 25 : x < 280 * s ? 30 : 50; return salida('Impuesto de 2027', s * p / 100, [['Porcentaje del salario base', p, 'pct'], ['Vence el', '1 de febrero de 2027', 'texto']], `Tu sociedad paga <strong>${$f(s * p / 100)}</strong>.`); },
    claves: [/persona(s)? juridica|sociedad anonima|sociedad inactiva/], desdeTexto: h => ({ v: primero(h), i: /inactiva/.test(h.texto) ? 'si' : 'no' })
  });
  const TIPOS = { ropa: ['Ropa, zapatos y accesorios', 14, 0], compu: ['Computadoras, celulares y tablets', 0, 0, 0], tv: ['Televisores y monitores', 14, 15], juego: ['Consolas de videojuegos', 14, 20], libro: ['Libros', 0, 0, 0, 0], otro: ['Otro: yo pongo el arancel', null, 0] };
  T({
    id: 'compras-por-internet', prioridad: 11, titulo: 'Impuestos por comprar en internet', corto: 'Amazon y otras tiendas: arancel e IVA.',
    desc: 'Calculá cuánto pagás en aduana por una compra del exterior según el producto, el flete y el seguro.',
    fuentes: [{ t: 'La Nación: impuestos de compras por internet, diciembre de 2026', url: 'https://www.nacion.com/economia/pidio-regalos-por-internet-esto-debe-tomar-en/V3UXCVNRLJGWNE3KEJXDROQAY4/story/' }, { t: 'TechWise: impuestos por categoría', url: 'https://techwisecr.com/preguntas-frecuentes/' }], ayuda: 'Los impuestos se cobran sobre el valor en aduana: precio, flete y seguro. Se suman el arancel (hasta 15%), el impuesto selectivo en algunos productos, 1% de la Ley 6946 y 13% de IVA sobre todo. Computadoras y celulares pagan solo IVA. La exoneración de $500 es para envíos familiares sin fin comercial, no para compras. El casillero cobra aparte.',
    campos: [num('p', 'Precio del producto', 100, 'US$'), num('f', 'Flete y seguro', 20, 'US$'), op('t', 'Tipo de producto', 'ropa', Object.entries(TIPOS).map(([k, x]) => [k, x[0]])), pct('a', 'Arancel, si elegiste "otro"', 10), num('tc', 'Precio del dólar', D.venta, 'colones')],
    calcular(v) { const c = pos(v.p) + pos(v.f), tc = v.tc > 0 ? v.tc : D.venta; if (!c) return error('Escribí el precio.'); const x = TIPOS[v.t], dai = c * (x[1] == null ? pos(v.a) : x[1]) / 100, sel = (c + dai) * x[2] / 100, l = c * (x[3] ?? 1) / 100, iva = (c + dai + sel + l) * (x[4] ?? 13) / 100, t = dai + sel + l + iva; return salida('Impuestos', t * tc, [['Valor en aduana', c * tc], ['Arancel', dai * tc], sel && ['Impuesto selectivo', sel * tc], l && ['Ley 6946', l * tc], ['IVA', iva * tc], ['Porcentaje total', t / c * 100, 'pct'], ['Te cuesta en total', (c + t) * tc]], t ? `Pagás <strong>${$f(t * tc)}</strong> de impuestos, el ${n(t / c * 100)}% del valor.` : 'Los libros no pagan arancel ni IVA.'); },
    claves: [/amazon|compr.*(internet|exterior|estados unidos)|aduana|casillero/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'impuesto-de-intereses', prioridad: 25, titulo: 'Impuesto sobre intereses y dividendos', corto: 'Lo que te retienen de tus inversiones.',
    desc: 'Mirá cuánto te retienen de los intereses de un certificado, un fondo o de los dividendos de una empresa.',
    fuentes: [F.capital], ayuda: 'La retención general es de 15% y se cobra sola: no hay que declararla. Hay inversiones con otra tarifa o exentas, como algunos títulos y ahorros en cooperativas y asociaciones: preguntá en la entidad y cambiá el porcentaje.', campos: [din('m', 'Intereses o dividendos', 200000), pct('t', 'Retención', 15)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const x = v.m * pos(v.t) / 100; return salida('Recibís', v.m - x, [['Retención', x]], `Te retienen <strong>${$f(x)}</strong> y no tenés que hacer nada más.`); },
    claves: [/impuesto.*(interes|dividendo)|dividendos/], desdeTexto: h => ({ m: primero(h) })
  });
  const VENCE = {
    iva: ['IVA y retenciones', ['01-15', '02-15', '03-15', '04-15', '05-17', '06-15', '07-15', '08-16', '09-16', '10-15', '11-15', '12-15']], renta: ['Declaración de renta de 2026', ['03-15']], parcial: ['Pagos parciales de renta', ['06-30', '09-30', '12-31']],
    simple: ['Régimen simplificado', ['01-15', '04-15', '07-15', '10-15']], jur: ['Impuesto a las personas jurídicas', ['02-01']], sol: ['Impuesto solidario', ['01-15']], rtbf: ['Registro de accionistas (RTBF)', ['04-30']]
  };
  T({
    id: 'calendario-tributario', prioridad: 13, titulo: 'Calendario tributario 2027', corto: 'Tu próximo vencimiento con Hacienda.',
    desc: 'Elegí el impuesto y mirá todas las fechas de 2027 y cuántos días faltan para la próxima.',
    fuentes: [F.calendario], ayuda: 'Cuando el vencimiento cae en fin de semana o feriado pasa al siguiente día hábil. Las fechas son las calculadas con esa regla: Hacienda todavía no había publicado su calendario oficial al armar esta página.', campos: [op('i', 'Impuesto', 'iva', Object.entries(VENCE).map(([k, x]) => [k, x[0]]))],
    calcular(v) { const h = new Date(); h.setHours(0, 0, 0, 0); const L = VENCE[v.i][1].map(x => parse('2027-' + x)), p = L.find(d => d >= h); return salida('Próximo vencimiento', p ? fecha(p) : 'Ya pasaron todos', [p && ['Faltan', dias(h, p), 'num', 'días'], ...L.map((d, k) => [L.length > 1 ? `Fecha ${k + 1}` : 'Fecha', fecha(d), 'texto'])], p ? `El próximo es el <strong>${fecha(p)}</strong>.` : 'Las fechas de 2028 todavía no están cargadas.', { f: 'texto' }); },
    claves: [/calendario|(cuando|fecha).*(vence|declar)|vencimiento/]
  });
  T({
    id: 'multa-hacienda', prioridad: 27, titulo: 'Multa por declarar tarde', corto: 'Medio salario base, con sus rebajas.',
    desc: 'Mirá cuánto cuesta presentar tarde una declaración a Hacienda y cuánto baja si la presentás por tu cuenta.',
    fuentes: [{ t: 'Siempre al Día: régimen simplificado y multas', url: 'https://siemprealdia.co/costa-rica/impuestos/regimen-simplificado-costa-rica/' }, F.valores], ayuda: `La multa por no declarar a tiempo es de medio salario base: ${$f(D.salarioBase / 2)} por cada declaración. Si la presentás antes de que Hacienda te notifique, la ley permite rebajar 75%, y 80% si además pagás la multa en ese momento. Los intereses del impuesto van aparte.`, campos: [num('d', 'Declaraciones atrasadas', 1, 'declaraciones'), op('r', 'Situación', '80', [['80', 'La presento y pago la multa'], ['75', 'La presento sin que me notifiquen'], ['0', 'Ya me notificaron']])],
    calcular(v) { const b = D.salarioBase / 2 * Math.max(1, entero(v.d)), t = b * (1 - v.r / 100); return salida('Multa', t, [['Multa completa', b], ['Rebaja', -b * v.r / 100]], `Pagás <strong>${$f(t)}</strong>, más intereses si debías impuesto.`); },
    claves: [/multa.*(hacienda|declar)|declar.*tarde/]
  });
})();
