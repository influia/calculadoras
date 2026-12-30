/* Venezuela: ISLR, IVA, IGTF, retenciones y sucesiones */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, tarifa, islr, parse, mas, fecha, error, salida, R, din, pct, dt, txt, num, op, siNo, dol, sal, tasa, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d)), ut = x => n(x, 0) + ' UT';
  const UT = `La unidad tributaria (UT) vale ${$f(D.ut)} desde junio de 2025.`;
  const TABLA = `La tarifa va de 6% (hasta 1.000 UT) a 34% (más de 6.000 UT, ${$f(6000 * D.ut)}). ${UT} Antes se resta el desgravamen único de ${D.desgravamen} UT (${$f(D.desgravamen * D.ut)}) y después una rebaja de ${D.rebaja} UT (${$f(D.rebaja * D.ut)}) por ti y otra igual por cada carga familiar.`;
  const REFORMA = 'La Asamblea aprobó en primera discusión, el 9 de diciembre de 2026, una reforma con tramos más altos. Todavía no es ley.';

  I({
    id: 'islr-anual', prioridad: 1, titulo: 'Calculadora de ISLR para personas', tituloCorto: 'ISLR del año', corto: 'Con desgravamen, rebajas y retenciones.',
    desc: 'Calcula tu impuesto sobre la renta del año como persona natural residente y cuánto te falta pagar.',
    fuentes: [F.islr, F.pwc], ayuda: `${TABLA} Las prestaciones sociales no pagan. ${REFORMA}`,
    campos: [din('g', 'Ingresos del año', 3420000), din('c', 'Costos y gastos, si trabajas por tu cuenta', 0), num('k', 'Cargas familiares', 1, 'personas', 'Cónyuge, hijos y padres que dependen de ti.'), din('o', 'Desgravámenes con factura', 0, 'Colegios, seguro, médicos y alquiler. Solo sirven si pasan del desgravamen único.'), din('r', 'Lo que ya te retuvieron', 0)],
    calcular(v) { const x = pos(v.g) - pos(v.c); if (!(x > 0)) return error('Escribe tus ingresos.'); const r = islr(x, entero(v.k), pos(v.o)), q = r.imp - pos(v.r); return salida(q >= 0 ? 'Te falta pagar' : 'Tienes a favor', Math.abs(q), [['Ingreso neto', ut(r.ut), 'texto'], ['Después del desgravamen', r.base * D.ut], ['Impuesto por tarifa', r.bruto], ['Rebajas', 0 - r.rebajas], ['Impuesto del año', r.imp], ['Parte de tu ingreso', r.imp / x * 100, 'pct']], [r.imp ? `Tu impuesto del año es <strong>${$f(r.imp)}</strong>, y tu último tramo paga ${r.tope}%.` : 'No te toca pagar impuesto.', r.ut > 1000 ? 'Igual tienes que declarar antes del 31 de marzo.' : '']); },
    claves: [/islr|impuesto sobre la renta/], desdeTexto: h => ({ g: h.mensual ? primero(h) * 12 : primero(h) })
  });

  I({
    id: 'debo-declarar-islr', prioridad: 2, titulo: '¿Tengo que declarar ISLR?', corto: 'Los límites de 1.000 y 1.500 UT.',
    desc: 'Mira si estás obligado a declarar el impuesto sobre la renta según lo que ganaste en el año.',
    fuentes: [F.islr], ayuda: `Declaran las personas residentes con un ingreso neto mayor de 1.000 UT (${$f(1000 * D.ut)}) o un ingreso bruto mayor de 1.500 UT (${$f(1500 * D.ut)}) en el año. ${UT} Como la UT casi no sube, hoy ese límite se pasa con menos de US$70 por año. Declarar no siempre significa pagar.`,
    campos: [din('g', 'Ingresos brutos del año', 600000), din('c', 'Costos y gastos', 0)],
    calcular(v) { if (!(v.g > 0)) return error('Escribe tus ingresos del año.'); const x = pos(v.g - pos(v.c)), s = x > 1000 * D.ut || v.g > 1500 * D.ut, r = islr(x); return salida('Declaración', s ? 'Tienes que declarar' : 'No estás obligado', [['Tus ingresos brutos', ut(v.g / D.ut), 'texto'], ['Tu ingreso neto', ut(x / D.ut), 'texto'], ['Impuesto estimado, sin cargas', r.imp]], s ? `Tienes hasta el <strong>31 de marzo</strong>${r.imp ? '' : ', aunque te dé cero'}.` : 'Puedes declarar igual si quieres un comprobante de ingresos.', { f: 'texto' }); },
    claves: [/(debo|tengo que|hay que) declarar|quien declara/], desdeTexto: h => ({ g: primero(h) })
  });

  I({
    id: 'retencion-de-sueldo', prioridad: 3, titulo: 'Porcentaje de retención de ISLR en tu sueldo (AR-I)', tituloCorto: 'Retención en el sueldo', corto: 'El número de tu planilla AR-I.',
    desc: 'Calcula el porcentaje de impuesto que la empresa debe retener de tu sueldo según la planilla AR-I.',
    fuentes: [F.islr, F.pwc], ayuda: `Se estima el impuesto de todo el año y se divide entre lo que vas a ganar. ${TABLA} La planilla AR-I se entrega en enero y se puede cambiar en marzo, junio, septiembre y diciembre si cambia tu sueldo.`,
    campos: [sal(), num('m', 'Meses de sueldo en el año, con utilidades', 14.5, 'meses', '12 meses más utilidades y bono vacacional.'), num('k', 'Cargas familiares', 1, 'personas')],
    calcular(v) { const g = pos(v.sal) * pos(v.m); if (!g) return error('Completa el sueldo y los meses.'); const r = islr(g, entero(v.k)), p = r.imp / g * 100; return salida('Te retienen', p, [['Lo que ganas en el año', g], ['Impuesto del año', r.imp], ['Retención por mes', v.sal * p / 100]], r.imp ? `De cada sueldo te retienen <strong>${$f(v.sal * p / 100)}</strong>.` : 'Con ese sueldo no hay retención.', { f: 'pct' }); },
    claves: [/ar-?i\b|retencion.*(sueldo|salario)/], desdeTexto: h => ({ sal: primero(h) })
  });

  I({
    id: 'retencion-honorarios', prioridad: 6, titulo: 'Retención de ISLR en facturas', tituloCorto: 'Retención en facturas', corto: 'Honorarios, servicios, alquiler y fletes.',
    desc: 'Calcula cuánto ISLR te retiene una empresa al pagarte una factura y cuánto te queda.',
    fuentes: [F.pwc, F.nomina], ayuda: `Son los porcentajes del Decreto 1.808. A las personas residentes se les retiene solo desde ${$f(D.ut * 83.3334)} (83,3334 UT) y se resta un sustraendo. A las empresas se les retiene desde el primer bolívar. El IVA no entra en la base. La retención es un adelanto: la restas en tu declaración.`,
    campos: [din('m', 'Monto sin IVA', 200000), op('q', 'Concepto', 'h', [['h', 'Honorarios profesionales'], ['c', 'Comisiones'], ['a', 'Alquiler'], ['s', 'Servicios o contratos'], ['f', 'Fletes']]), op('t', 'Quién cobra', 'p', [['p', 'Persona residente'], ['e', 'Empresa']]), siNo('i', '¿La factura lleva IVA?', 'si')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const P = { h: [3, 5], c: [3, 5], a: [3, 5], s: [1, 2], f: [1, 3] }[v.q][v.t === 'p' ? 0 : 1], min = D.ut * 83.3334, x = v.t === 'e' ? v.m * P / 100 : v.m > min ? Math.max(0, v.m * P / 100 - min * P / 100) : 0, i = v.i === 'si' ? v.m * D.iva / 100 : 0; return salida('Te retienen', x, [['Porcentaje', P, 'pct'], v.t === 'p' && x && ['Sustraendo', min * P / 100], i && ['IVA de la factura', i], ['Te pagan', v.m + i - x]], [`Recibes <strong>${$f(v.m + i - x)}</strong>.`, 'Pide el comprobante de retención. Si quien paga es contribuyente especial, también te retiene parte del IVA.']); },
    claves: [/retencion|honorarios/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'iva', prioridad: 4, titulo: 'Calculadora de IVA', corto: 'Sumar o sacar el 16%.',
    desc: 'Suma el IVA a un precio o sácalo de un total, con la tasa de 16%, la reducida de 8% o la de lujo.',
    fuentes: [F.pwc], ayuda: 'La tasa general es 16%, y la reducida, 8%. Los bienes de lujo pagan entre 15% y 20% más: aquí usamos 31% (16 más 15). Muchos alimentos y medicinas están exentos. Para sacar el IVA de un total se divide entre 1,16: no se le quita 16%.',
    campos: [din('m', 'Monto', 5000), op('q', 'Qué quieres hacer', 's', [['s', 'Sumar el IVA'], ['r', 'Sacar el IVA del total']]), op('t', 'Tasa', '16', [['16', '16%'], ['8', '8%'], ['31', '31%, lujo']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const k = 1 + v.t / 100, b = v.q === 's' ? v.m : v.m / k; return salida(v.q === 's' ? 'Total con IVA' : 'Precio sin IVA', v.q === 's' ? b * k : b, [['Base', b], [`IVA de ${v.t}%`, b * k - b], ['Total', b * k]], `El IVA es <strong>${$f(b * k - b)}</strong>.`); },
    claves: [/\biva\b(?!.*(pagar|retenc|declar))/], desdeTexto: h => ({ m: primero(h), q: /sin iva|sacar|quitar/.test(h.texto) ? 'r' : 's' })
  });

  I({
    id: 'iva-por-pagar', prioridad: 7, titulo: 'IVA por pagar en el período', tituloCorto: 'IVA por pagar', corto: 'Débitos, créditos y retenciones.',
    desc: 'Calcula cuánto IVA te toca pagar al SENIAT con tus ventas, tus compras y lo que te retuvieron.',
    fuentes: [F.pwc, F.seniat], ayuda: 'Al IVA que cobraste en tus ventas le restas el IVA de tus compras con factura, el excedente del período anterior y las retenciones con comprobante. Los contribuyentes ordinarios declaran en los primeros 15 días del mes siguiente. Los especiales, según su calendario.',
    campos: [din('v', 'Ventas gravadas, sin IVA', 900000), din('c', 'Compras con factura, sin IVA', 500000), din('e', 'Excedente del período anterior', 0), din('r', 'IVA que te retuvieron', 0)],
    calcular(v) { const d = pos(v.v) * 0.16, c = pos(v.c) * 0.16, x = d - c - pos(v.e), q = x - pos(v.r); if (!(d || c)) return error('Escribe tus ventas y compras.'); return salida(q >= 0 ? 'IVA por pagar' : 'Queda a tu favor', Math.abs(q), [['IVA de tus ventas', d], ['IVA de tus compras', -c], v.e > 0 && ['Excedente anterior', -v.e], v.r > 0 && ['Retenciones', -v.r]], q >= 0 ? `Tienes que pagar <strong>${$f(q)}</strong>.` : 'No pagas, y lo que sobra lo usas en el período siguiente.'); },
    claves: [/iva.*(pagar|declar)|declar.*iva/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'retencion-iva', prioridad: 9, titulo: 'Retención de IVA de 75% o 100%', tituloCorto: 'Retención de IVA', corto: 'Cuando le vendes a un contribuyente especial.',
    desc: 'Calcula cuánto IVA te retiene un contribuyente especial y cuánto te paga por la factura.',
    fuentes: [F.pwc, F.seniat], ayuda: 'Los contribuyentes especiales retienen 75% del IVA de la factura. Retienen 100% si el IVA no está separado, si la factura no cumple los requisitos o si tu RIF tiene un problema. Lo retenido lo restas en tu próxima declaración con el comprobante.',
    campos: [din('m', 'Factura, sin IVA', 300000), op('p', 'Retención', '75', [['75', '75%'], ['100', '100%']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const i = v.m * 0.16, r = i * v.p / 100; return salida('Te retienen de IVA', r, [['IVA de la factura', i], ['Te pagan de IVA', i - r], ['Recibes en total', v.m + i - r]], `De una factura de ${$f(v.m + i)} recibes <strong>${$f(v.m + i - r)}</strong>.`); },
    claves: [/retenc.*iva/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'igtf', prioridad: 5, titulo: 'Calculadora de IGTF: el 3% por pagar en dólares', tituloCorto: 'IGTF', corto: 'Cuánto te suman por pagar en divisas.',
    desc: 'Calcula el IGTF que te cobran si pagas una compra en dólares, en otra moneda extranjera o en criptomonedas.',
    fuentes: [F.deloitte, F.pwc], ayuda: 'Es 3% sobre lo que pagas en divisas o criptomonedas a un comercio que sea contribuyente especial, como las grandes cadenas. Se cobra sobre el total con IVA. Si pagas en bolívares, con tarjeta venezolana, pago móvil o transferencia, no lo pagas. Una bodega que no es contribuyente especial no lo puede cobrar.',
    campos: [dol('m', 'Total de la compra, con IVA', 50), dol('d', 'De eso, cuánto pagas en divisas', 50), tasa()],
    calcular(v) { const d = Math.min(pos(v.m), pos(v.d)); if (!d) return error('Escribe el total y lo que pagas en divisas.'); const x = d * D.igtf / 100; return salida('IGTF', x, [['Total que pagas', v.m + x, 'usd'], ['Si pagas todo en bolívares', $f(v.m * pos(v.b)), 'texto'], ['IGTF en bolívares', x * pos(v.b)]], `Por pagar en divisas te suman <strong>${us(x)}</strong>.`, { f: 'usd' }); },
    claves: [/igtf|3 ?%.*(dolar|divisa)/], desdeTexto: h => ({ m: primero(h), d: primero(h) })
  });

  I({
    id: 'unidad-tributaria', prioridad: 8, titulo: 'Unidad tributaria: pasar UT a bolívares', tituloCorto: 'Unidad tributaria', corto: `Hoy vale Bs. ${D.ut}.`,
    desc: 'Convierte unidades tributarias a bolívares y a dólares, o al revés.',
    fuentes: [F.islr, F.seniat], ayuda: `${UT} Antes valía Bs. 9. Se usa para el impuesto sobre la renta, las retenciones y algunas tasas. Muchas multas ya no usan la UT, sino la moneda de mayor valor que publica el BCV.`,
    campos: [num('m', 'Cantidad', 1000), op('q', 'Qué quieres hacer', 'u', [['u', 'UT a bolívares'], ['b', 'Bolívares a UT']]), tasa()],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const a = v.q === 'u', bs = a ? v.m * D.ut : v.m; return salida(a ? 'En bolívares' : 'En unidades tributarias', a ? $f(bs) : ut(bs / D.ut), [['Valor de la UT', $f(D.ut), 'texto'], v.b > 0 && ['En dólares del BCV', us(bs / v.b), 'texto']], a ? `${n(v.m)} UT son <strong>${$f(bs)}</strong>.` : `${$f(bs)} son <strong>${n(bs / D.ut)} UT</strong>.`, { f: 'texto' }); },
    claves: [/unidad(es)? tributaria|\but\b/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'islr-empresa', prioridad: 10, titulo: 'ISLR de una empresa', corto: 'Tarifa 2: 15%, 22% y 34%.',
    desc: 'Calcula el impuesto sobre la renta de una compañía anónima según su ganancia del año.',
    fuentes: [F.deloitte, F.pwc], ayuda: `Hasta 2.000 UT (${$f(2000 * D.ut)}) paga 15%; de ahí a 3.000 UT, 22%; y más de 3.000 UT (${$f(3000 * D.ut)}), 34%. Con la UT de hoy casi toda empresa paga 34%. Bancos y petroleras tienen otras tasas. ${REFORMA}`,
    campos: [din('g', 'Ganancia gravable del año', 5000000), din('r', 'Retenciones y anticipos', 0), tasa()],
    calcular(v) { if (!(v.g > 0)) return error('Escribe la ganancia.'); const t = tarifa(v.g / D.ut, D.islrEmpresa), x = t.x * D.ut, q = x - pos(v.r); return salida(q >= 0 ? 'Te falta pagar' : 'Tienes a favor', Math.abs(q), [['Ganancia', ut(v.g / D.ut), 'texto'], ['Impuesto del año', x], ['Tasa real', x / v.g * 100, 'pct'], ['Queda después del impuesto', v.g - x], v.b > 0 && ['Impuesto, en dólares', us(x / v.b), 'texto']], `La empresa paga <strong>${$f(x)}</strong> de ISLR.`, { barra: [['Queda', v.g - x, COR.a], ['ISLR', x, COR.b]] }); },
    claves: [/(islr|impuesto).*(empresa|compania)/], desdeTexto: h => ({ g: primero(h) })
  });

  /* Ley de sucesiones, artículo 7: límites en UT y [%, sustraendo] por grado */
  const LIM = [15, 50, 100, 250, 500, 1000, 4000, Infinity];
  const SUC = { h: ['Hijos, cónyuge, padres o nietos', [1, 2.5, 5, 7.5, 10, 15, 20, 25], [0, 0.23, 1.48, 3.98, 10.23, 35.23, 85.23, 285.23]], s: ['Hermanos y sobrinos', [2.5, 5, 10, 15, 20, 25, 30, 40], [0, 0.38, 2.88, 7.88, 20.38, 45.38, 95.38, 495.38]], t: ['Tíos y primos', [6, 12.5, 20, 25, 30, 35, 40, 50], [0, 0.98, 4.73, 9.73, 22.23, 47.23, 97.23, 497.23]], o: ['Otros parientes o personas', [10, 15, 25, 30, 35, 40, 45, 55], [0, 0.75, 5.75, 10.75, 23.25, 48.25, 98.25, 498.25]] };
  I({
    id: 'herencia', prioridad: 11, titulo: 'Impuesto sobre sucesiones: cuánto paga una herencia', tituloCorto: 'Impuesto de herencia', corto: 'Según el parentesco y la parte de cada uno.',
    desc: 'Calcula el impuesto que paga cada heredero según su parentesco y la fecha límite para declarar.',
    fuentes: [F.sucesion], ayuda: `Cada heredero paga según lo que recibe, en unidades tributarias (${$f(D.ut)}). La tarifa va de 1% a 25% para hijos, cónyuge y padres, y de 10% a 55% para quienes no son familia cercana. Hijos, cónyuge y padres no pagan si su parte no pasa de 75 UT (${$f(75 * D.ut)}). La vivienda principal puede quedar fuera si pasa a la familia directa. La declaración se hace en 180 días hábiles.`,
    campos: [din('t', 'Valor de los bienes', 20000000), din('c', 'Deudas y gastos', 0), din('w', 'Vivienda principal, si queda fuera', 0), num('k', 'Herederos en partes iguales', 3), op('q', 'Parentesco', 'h', Object.entries(SUC).map(([k, x]) => [k, x[0]])), tasa()],
    calcular(v) { const k = entero(v.k), t = pos(v.t) - pos(v.c) - pos(v.w); if (!(k && t > 0)) return error('Completa el valor y los herederos.'); const p = t / k, u = p / D.ut, i = LIM.findIndex(x => u <= x), [, P, S] = SUC[v.q], x = v.q === 'h' && u <= 75 ? 0 : Math.max(0, u * P[i] / 100 - S[i]) * D.ut; return salida('Paga cada heredero', x, [['Parte de cada uno', p], ['En unidades tributarias', ut(u), 'texto'], ['Tasa de su tramo', x ? P[i] : 0, 'pct'], ['Entre todos', x * k], v.b > 0 && ['En dólares, entre todos', us(x * k / v.b), 'texto']], x ? `Cada uno paga <strong>${$f(x)}</strong>, el ${n(x / p * 100, 1)}% de lo que recibe.` : 'No les toca pagar, pero igual hay que declarar.'); },
    claves: [/herencia|sucesion|heredero/], desdeTexto: h => ({ t: primero(h) })
  });

  I({
    id: 'grandes-patrimonios', prioridad: 14, titulo: 'Impuesto a los grandes patrimonios', tituloCorto: 'Grandes patrimonios', corto: 'Solo contribuyentes especiales.',
    desc: 'Mira si tu patrimonio paga el impuesto a los grandes patrimonios y cuánto sería.',
    fuentes: [F.pwc], ayuda: `Lo pagan solo los contribuyentes especiales con un patrimonio de 150 millones de UT o más (${$f(150e6 * D.ut)}). La tasa es 0,25% sobre lo que pasa de ese monto.`,
    campos: [dol('m', 'Patrimonio neto', 8000000), siNo('e', '¿Eres contribuyente especial?', 'si'), tasa()],
    calcular(v) { if (!(v.m > 0 && v.b > 0)) return error('Completa el patrimonio y la tasa.'); const bs = v.m * v.b, L = 150e6 * D.ut, x = v.e === 'si' ? pos(bs - L) * 0.0025 : 0; return salida('Impuesto del año', x, [['Patrimonio en bolívares', bs], ['Límite', L], ['Límite en dólares', us(L / v.b), 'texto'], ['Impuesto en dólares', us(x / v.b), 'texto']], x ? `Pagas 0,25% de lo que pasa del límite: <strong>${$f(x)}</strong>.` : v.e === 'si' ? 'Tu patrimonio está por debajo del límite.' : 'Si no eres contribuyente especial, no lo pagas.'); },
    claves: [/patrimonio/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'premios-loteria', prioridad: 13, titulo: 'Impuesto a premios de lotería y apuestas', tituloCorto: 'Impuesto a premios', corto: '16% o 34% del premio.',
    desc: 'Calcula cuánto te queda de un premio de lotería, de un juego o de una apuesta después del impuesto.',
    fuentes: [F.pwc], ayuda: 'Los premios de lotería y de hipódromo pagan 16%. Las ganancias de juegos y apuestas, 34%. El impuesto lo retiene quien paga el premio y no se suma a tus otros ingresos.',
    campos: [din('m', 'Premio', 1000000), op('q', 'De dónde viene', '16', [['16', 'Lotería o hipódromo'], ['34', 'Juegos y apuestas']]), tasa()],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el premio.'); const x = v.m * v.q / 100; return salida('Te queda', v.m - x, [['Impuesto', x], v.b > 0 && ['En dólares', us((v.m - x) / v.b), 'texto']], `De ${$f(v.m)} recibes <strong>${$f(v.m - x)}</strong>.`); },
    claves: [/premio|loteria|animalito|apuesta/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'impuesto-municipal', prioridad: 12, titulo: 'Impuesto municipal a las ventas de tu negocio', tituloCorto: 'Impuesto municipal', corto: 'Actividades económicas: según tu alcaldía.',
    desc: 'Calcula el impuesto de actividades económicas de tu alcaldía con tus ventas y la tasa de tu ramo.',
    fuentes: [F.pwc], ayuda: 'Lo cobra cada alcaldía sobre las ventas, no sobre la ganancia. La tasa depende del ramo y del municipio, y suele tener un mínimo atado al dólar o a la moneda de mayor valor. Busca tu ramo en la ordenanza de tu alcaldía.',
    campos: [din('v', 'Ventas del mes, sin IVA', 900000), pct('p', 'Tasa de tu ramo', 2), din('k', 'Mínimo que cobra tu alcaldía', 20000), pct('g', 'Tu ganancia sobre las ventas', 25)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe tus ventas.'); const x = Math.max(v.v * pos(v.p) / 100, pos(v.k)), g = v.v * pos(v.g) / 100; return salida('Impuesto del mes', x, [['Tu ganancia del mes', g], ['Parte de tu ganancia que se lleva', g ? x / g * 100 : 0, 'pct'], ['En el año', x * 12]], x > v.v * pos(v.p) / 100 ? `Pagas el mínimo, <strong>${$f(x)}</strong>, porque tus ventas dan menos.` : `Pagas <strong>${$f(x)}</strong> este mes.`); },
    claves: [/alcaldia|municipal|patente|actividades economicas/], desdeTexto: h => ({ v: primero(h) })
  });

  /* Dígito verificador: letra y 8 números por sus pesos, módulo 11 */
  const LETRA = { V: 1, E: 2, J: 3, C: 3, P: 4, G: 5 }, PESO = [3, 2, 7, 6, 5, 4, 3, 2];
  I({
    id: 'validar-rif', prioridad: 15, cat: 'utiles', titulo: 'Validar un RIF y sacar su último número', tituloCorto: 'Validar un RIF', corto: 'Descubre errores al copiarlo.',
    desc: 'Comprueba si un RIF está bien escrito o calcula su último número a partir de la cédula.',
    fuentes: [F.seniat], ayuda: 'El último número del RIF sale de una cuenta con la letra y los ocho anteriores. Si no coincide, hay un error al copiarlo. La cuenta se hace en tu navegador: no guardamos ni enviamos nada, y no dice si el RIF está activo.',
    campos: [Object.assign(txt('r', 'RIF o cédula', 'G-20000303-0'), { ph: 'V-12345678-0' })],
    calcular(v) { const s = String(v.r).toUpperCase().replace(/[^A-Z0-9]/g, ''), m = /^([VEJPGC])(\d{6,9})$/.exec(s); if (!m) return error('Escríbelo con la letra: V, E, J, P, G o C, y los números.'); const k = m[2].length === 9, b = (k ? m[2].slice(0, 8) : m[2]).padStart(8, '0'), t = LETRA[m[1]] * 4 + [...b].reduce((a, x, i) => a + x * PESO[i], 0), r = 11 - t % 11, d = r > 9 ? 0 : r, bien = !k || +m[2][8] === d; return salida(k ? 'Resultado' : 'RIF completo', k ? (bien ? 'Está bien escrito' : 'Tiene un error') : `${m[1]}-${b}-${d}`, [['Último número correcto', String(d), 'texto'], ['Tipo', { V: 'Persona venezolana', E: 'Persona extranjera', J: 'Empresa', P: 'Pasaporte', G: 'Gobierno', C: 'Comuna o consejo comunal' }[m[1]], 'texto']], bien ? `El RIF es <strong>${m[1]}-${b}-${d}</strong>.` : 'El último número no coincide: revisa si copiaste bien todos los números.', { f: 'texto' }); },
    claves: [/\brif\b/], desdeTexto: () => ({})
  });
})();
