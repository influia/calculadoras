/* Perú: impuestos y SUNAT */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, escala, entero, pos, parse, mas, dias, fecha, habil, venceSunat, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero, notaUIT } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const DOM = d => { while (!habil(d)) d = mas(d, 1); return d; };
  const UIT = D.uit;
  const F_CUARTA = { t: 'SUNAT: R.S. 000390-2025, suspensión de cuarta categoría', url: 'https://www.sunat.gob.pe/legislacion/superin/2025/000390-2025.pdf' };
  const F_DED = { t: 'SUNAT: gastos deducibles para 2026', url: 'https://personas.sunat.gob.pe/devoluciones/gastos-deducibles-para-ano-2026' };
  const F_MULTA = { t: 'Multas tributarias y su gradualidad', url: 'https://www.cierrecont.pe/' };
  const F_TIM = { t: 'Intereses moratorios de SUNAT', url: 'https://tramitesperu.com/calculadoras/intereses-sunat/' };

  I({
    id: 'igv', prioridad: 9, titulo: 'Calculadora de IGV', corto: 'Suma o quita el 18% de un precio.',
    desc: 'Agrega o quita el IGV de 18% a un monto y mira el valor de venta, el impuesto y el precio final.',
    fuentes: [F.igv], ayuda: `El IGV es 18% en total. En 2027 se reparte en ${D.igvResto}% de IGV y ${D.ipm}% de Impuesto de Promoción Municipal, pero lo que pagas no cambia. Para quitarlo se divide entre 1.18: restar el 18% da un resultado equivocado.`,
    campos: [din('m', 'Monto', 1000), op('t', 'Qué quieres hacer', 'mas', [['mas', 'Agregar IGV'], ['menos', 'Quitar IGV']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const b = v.t === 'mas' ? v.m : v.m / 1.18, i = b * 0.18; return salida(v.t === 'mas' ? 'Precio con IGV' : 'Valor sin IGV', v.t === 'mas' ? b + i : b, [['Valor de venta', b], ['IGV (18%)', i], ['Precio de venta', b + i]], `${$f(b)} más ${$f(i)} de IGV dan <strong>${$f(b + i)}</strong>.`, { barra: [['Valor', b, COR.a], ['IGV', i, COR.b]] }); },
    claves: [/\bigv\b/], desdeTexto: h => ({ m: primero(h), t: /(quitar|sin|restar|sacar|incluye|incluido)/.test(h.texto) ? 'menos' : 'mas' })
  });

  I({
    id: 'igv-restaurantes', prioridad: 10, titulo: 'IGV de restaurantes y hoteles', corto: '10.5% en 2026 y 15% en 2027.',
    desc: 'Calcula el IGV reducido de restaurantes, hoteles y servicios de comida mype, y cuánto sube el precio en 2027.',
    fuentes: [F.igv], ayuda: 'Las micro y pequeñas empresas de restaurantes, hoteles, alojamientos y catering pagan una tasa reducida: 10.5% en 2026 y 15% en 2027. Para el resto es 18%. Hay que cumplir los requisitos de la Ley 31556: ser mype y que por lo menos 70% de los ingresos sean de esa actividad.',
    campos: [din('m', 'Precio que cobras hoy, con IGV', 25), op('y', 'Tasa', '2027', [['2026', '2026: 10.5%'], ['2027', '2027: 15%'], ['g', 'General: 18%']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const b = v.m / 1.105, t = { 2026: 10.5, 2027: 15, g: 18 }[v.y], p = b * (1 + t / 100); return salida('Precio para ganar lo mismo', p, [['Valor sin IGV', b], [`IGV de ${n(t)}%`, b * t / 100], ['Cambia tu precio en', p - v.m], ['Si no lo subes, dejas de ganar', b - v.m / (1 + t / 100)]], v.y === '2026' ? 'Es tu precio actual con la tasa de 2026.' : `Para ganar lo mismo tendrías que cobrar <strong>${$f(p)}</strong>, ${n((p / v.m - 1) * 100, 1)}% más.`); },
    claves: [/igv.*(restaurante|hotel|comida)|(restaurante|hotel).*igv/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'recibo-por-honorarios', prioridad: 9, titulo: 'Recibo por honorarios', corto: 'La retención de 8% y lo que recibes.',
    desc: 'Calcula cuánto recibes por un recibo por honorarios, cuándo te retienen el 8% y cuánto facturar para recibir un monto exacto.',
    fuentes: [F.quinta, F_CUARTA], ayuda: `Si tu cliente es una empresa y el recibo pasa de ${$f(D.cuarta.minimo)}, te retiene 8% salvo que tengas suspensión. Esa retención es un adelanto de tu impuesto anual: si pagaste de más, SUNAT te la devuelve. Si el cliente es una persona sin negocio, no hay retención.`,
    campos: [din('m', 'Monto', 4000), op('t', 'Ese monto es', 'b', [['b', 'El total del recibo'], ['n', 'Lo que quiero recibir']]), siNo('s', '¿Tienes suspensión de retenciones?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const con = v.s === 'no' && (v.t === 'b' ? v.m > D.cuarta.minimo : v.m > D.cuarta.minimo * 0.92), b = v.t === 'b' ? v.m : con ? v.m / 0.92 : v.m, r = con && b > D.cuarta.minimo ? b * 0.08 : 0; return salida('Recibes', b - r, [['Total del recibo', b], ['Retención de 8%', 0 - r]], [r ? `Emite el recibo por ${$f(b)}: te retienen ${$f(r)} y recibes <strong>${$f(b - r)}</strong>.` : `No te retienen: recibes <strong>${$f(b)}</strong> completos.`, !r && v.s === 'no' ? `La retención empieza en recibos de más de ${$f(D.cuarta.minimo)}.` : '']); },
    claves: [/recibos? por honorarios|honorarios|\brhe?\b|cuarta/], desdeTexto: h => ({ m: primero(h), t: /recibir|neto/.test(h.texto) ? 'n' : 'b' })
  });

  I({
    id: 'suspension-cuarta-categoria', prioridad: 10, titulo: 'Suspensión de retenciones de cuarta', corto: '¿Puedes pedirla? Revisa el tope.',
    desc: 'Revisa si puedes pedir la suspensión de retenciones de cuarta categoría y si debes hacer pagos a cuenta cada mes.',
    fuentes: [F_CUARTA], ayuda: `Con los montos de 2026 puedes pedirla si esperas ganar hasta ${$f(D.cuarta.anio)} en el año (${$f(D.cuarta.dirAnio)} si eres director de empresa o similar). No declaras cada mes si no pasas de ${$f(D.cuarta.mes)} (${$f(D.cuarta.dirMes)} directores). SUNAT publica montos nuevos cuando cambia la UIT, y hay que pedir la suspensión otra vez cada año. Se tramita gratis en SUNAT Operaciones en Línea con el formulario 1609.`,
    campos: [din('m', 'Honorarios promedio al mes', 3500), num('k', 'Meses con ingresos', 12, 'meses'), din('q', 'Ingresos en planilla en el año', 0), siNo('d', '¿Eres director, regidor o similar?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus honorarios.'); const t = v.m * Math.min(12, entero(v.k)) + pos(v.q), a = v.d === 'si' ? D.cuarta.dirAnio : D.cuarta.anio, mm = v.d === 'si' ? D.cuarta.dirMes : D.cuarta.mes, mes = v.m + pos(v.q) / 12, ok = t <= a; return salida(ok ? 'Te queda de margen' : 'Pasas el tope por', Math.abs(a - t), [['Ingresos estimados del año', t], ['Tope anual', a], ['Tope mensual', mm], ['Pago a cuenta del mes', mes > mm && !ok ? v.m * 0.08 : 0]], [ok ? '<strong>Puedes pedir la suspensión</strong>: no te retendrán el 8%.' : 'No puedes pedir la suspensión con estos ingresos.', mes > mm ? 'Un mes por encima del tope mensual te obliga a declarar, salvo que tengas la suspensión.' : 'Tampoco tienes que presentar la declaración mensual.']); },
    claves: [/suspension|suspender.*retenc/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'renta-anual', prioridad: 9, titulo: 'Renta anual de cuarta y quinta', corto: '¿Pagas o te devuelven?',
    desc: 'Calcula tu impuesto a la renta anual por honorarios y planilla, con las 7 UIT y las 3 UIT de gastos, y si SUNAT te devuelve dinero.',
    fuentes: [F.quinta, F_DED, F.uit], ayuda: `A los honorarios se les resta 20%, hasta 24 UIT. Se suma la planilla y se restan 7 UIT (${$f(7 * UIT)}). Después puedes restar hasta 3 UIT (${$f(3 * UIT)}) por gastos con comprobante. A lo que queda se aplica la escala de 8% a 30%. ${notaUIT} Para la declaración de 2026, que se presenta en 2027, esta es la UIT correcta.`,
    campos: [din('c', 'Honorarios del año', 40000), din('q', 'Ingresos en planilla del año', 20000), din('g', 'Gastos deducibles reconocidos', 3000, 'Lo que calcula SUNAT, no el total gastado.'), din('r', 'Retenciones y pagos a cuenta', 3200)],
    calcular(v) { const c = pos(v.c), q = pos(v.q); if (!(c + q)) return error('Escribe tus ingresos del año.'); const d = Math.min(c * 0.2, 24 * UIT), b = Math.max(0, c - d + q - 7 * UIT), g = Math.min(b, pos(v.g), 3 * UIT), e = escala(b - g), s = e.imp - pos(v.r); return salida(s > 0 ? 'Te falta pagar' : 'Saldo a tu favor', Math.abs(s), [['Deducción de 20%', d], ['Parte libre (7 UIT)', Math.min(7 * UIT, c - d + q)], ['Gastos deducibles', g], ['Renta que paga', b - g], ['Impuesto del año', e.imp], ['Ya pagado', pos(v.r)]], [s > 0 ? `Tendrías que pagar <strong>${$f(s)}</strong>.` : s < 0 ? `SUNAT te devolvería <strong>${$f(-s)}</strong>.` : 'No pagas ni te devuelven.', b - g === 0 ? 'Tus ingresos no pasan de la parte libre.' : '']); },
    claves: [/renta anual|declaracion (jurada )?anual|devoluc|impuesto a la renta/], desdeTexto: h => ({ c: primero(h) })
  });

  I({
    id: 'gastos-deducibles', prioridad: 10, titulo: 'Gastos deducibles de 3 UIT', corto: 'Restaurantes, médicos, alquiler y más.',
    desc: 'Calcula cuánto de tus gastos con boleta o recibo electrónico puedes restar de tu renta y cuánto impuesto ahorras.',
    fuentes: [F_DED, F.uit], ayuda: `SUNAT reconoce 15% de restaurantes, bares y hoteles; 30% de honorarios de médicos y odontólogos; 30% de otros profesionales y oficios con recibo por honorarios; 30% del alquiler de vivienda y 100% del EsSalud de la trabajadora del hogar. El tope es de 3 UIT (${$f(3 * UIT)}). Pide el comprobante con tu DNI y paga con medios bancarios desde S/ 2,000 o US$ 500. ${notaUIT}`,
    campos: [din('r', 'Restaurantes y hoteles en el año', 4000), din('m', 'Médicos y odontólogos', 2000), din('p', 'Otros profesionales y oficios', 1500), din('a', 'Alquiler de tu vivienda', 12000), din('e', 'EsSalud de tu trabajadora del hogar', 0), op('t', 'Tu último tramo de impuesto', '8', [['0', 'No pago renta'], ['8', '8%'], ['14', '14%'], ['17', '17%'], ['20', '20%'], ['30', '30%']])],
    calcular(v) { const p = [['Restaurantes y hoteles (15%)', pos(v.r) * 0.15], ['Médicos (30%)', pos(v.m) * 0.3], ['Profesionales y oficios (30%)', pos(v.p) * 0.3], ['Alquiler (30%)', pos(v.a) * 0.3], ['EsSalud del hogar (100%)', pos(v.e)]], s = p.reduce((a, b) => a + b[1], 0), x = Math.min(s, 3 * UIT); return salida('Ahorras de impuesto', x * v.t / 100, [...p.filter(f => f[1]), ['Puedes restar', x], ['Tope', 3 * UIT]], [`Puedes restar ${$f(x)} y ahorrar cerca de <strong>${$f(x * v.t / 100)}</strong>.`, s > x ? 'Pasaste el tope: el resto no cuenta.' : '']); },
    claves: [/deducib|3 uit/], desdeTexto: () => ({})
  });

  I({
    id: 'impuesto-alquiler', prioridad: 10, titulo: 'Impuesto por alquilar un inmueble', corto: '5% del alquiler, cada mes.',
    desc: 'Calcula el impuesto a la renta de primera categoría que paga quien alquila un departamento, casa o local en Perú.',
    fuentes: [F.inmueble], ayuda: 'El dueño paga 5% de cada mes de alquiler, aunque el inquilino no haya pagado. Se declara con el recibo de arrendamiento electrónico (guía 1683) según el vencimiento de tu RUC. La ley supone un alquiler mínimo de 6% al año del valor del autoavalúo: si cobras menos, se regulariza en la declaración anual.',
    campos: [din('a', 'Alquiler mensual', 1800), num('k', 'Meses alquilado', 12, 'meses'), din('v', 'Autoavalúo del inmueble', 200000), num('t', 'Tipo de cambio, si cobras en dólares', 1, 'soles', 'Deja 1 si cobras en soles.')],
    calcular(v) { const a = pos(v.a) * (pos(v.t) || 1), k = Math.min(12, entero(v.k)); if (!a || !k) return error('Completa alquiler y meses.'); const b = a * k, m = pos(v.v) * 0.06 * k / 12, x = Math.max(b, m) * 0.05; return salida('Impuesto por mes', a * 0.05, [['Alquiler del año', b], ['Alquiler mínimo que supone la ley', m], ['Impuesto del año', x], m > b && ['A regularizar en la anual', x - b * 0.05], ['Te queda limpio en el año', b - x]], `Cada mes pagas <strong>${$f(a * 0.05)}</strong> a SUNAT.`); },
    claves: [/primera categoria|impuesto.*alquil|alquil.*(sunat|impuesto)/], desdeTexto: h => ({ a: primero(h) })
  });

  I({
    id: 'venta-de-inmueble', prioridad: 10, titulo: 'Impuesto por vender un inmueble', corto: '5% de la ganancia, con excepciones.',
    desc: 'Calcula el impuesto a la renta de segunda categoría por vender una casa, departamento o terreno en Perú.',
    fuentes: [F.inmueble], ayuda: 'Se paga 5% de la ganancia: el precio de venta menos el costo de compra actualizado y las mejoras con comprobante. No pagas si lo compraste antes de 2004 o si era tu casa habitación, es decir, tu única vivienda durante al menos dos años. El costo se actualiza con un índice que publica el MEF: escribe el que corresponde a tu mes de compra, o deja 1.',
    campos: [din('v', 'Precio de venta', 450000), din('c', 'Precio de compra', 300000), num('i', 'Índice de actualización', 1, 'veces'), din('m', 'Mejoras con comprobante', 10000), siNo('h', '¿Era tu única casa por 2 años o más?'), siNo('a', '¿La compraste antes de 2004?')],
    calcular(v) { if (!(v.v > 0)) return error('Escribe el precio de venta.'); const c = pos(v.c) * (pos(v.i) || 1) + pos(v.m), g = Math.max(0, v.v - c), ex = v.h === 'si' || v.a === 'si', x = ex ? 0 : g * 0.05; return salida('Impuesto', x, [['Costo reconocido', c], ['Ganancia', g], ['Te queda de la venta', v.v - x]], ex ? 'No pagas este impuesto, pero tienes que presentar una comunicación al notario.' : [`Pagas <strong>${$f(x)}</strong>, hasta el mes siguiente a la venta.`, 'El notario te pide el comprobante antes de elevar la escritura.']); },
    claves: [/(vend|venta).*(casa|departamento|inmueble|terreno)|segunda categoria/], desdeTexto: h => ({ v: primero(h), c: h.montos[1] })
  });

  I({
    id: 'dividendos', prioridad: 13, titulo: 'Impuesto a los dividendos', corto: '5% de lo que te reparte la empresa.',
    desc: 'Calcula el impuesto a los dividendos y cuánto se paga en total entre la empresa y el dueño.',
    fuentes: [F.regimenes], ayuda: 'La empresa paga 29.5% de su utilidad en el régimen general. Al repartir lo que queda, retiene 5% por dividendos. En el Régimen MYPE Tributario las primeras 15 UIT de utilidad pagan 10%. En el Nuevo RUS no hay dividendos.',
    campos: [din('u', 'Utilidad de la empresa antes de impuestos', 100000), op('r', 'Régimen', 'g', [['g', 'General'], ['m', 'MYPE Tributario']]), pct('p', 'Tu participación', 100), pct('d', 'Parte que se reparte', 100)],
    calcular(v) { if (!(v.u > 0)) return error('Escribe la utilidad.'); const e = v.r === 'g' ? v.u * 0.295 : Math.min(v.u, 15 * UIT) * 0.1 + Math.max(0, v.u - 15 * UIT) * 0.295, b = (v.u - e) * pos(v.p) / 100 * Math.min(100, pos(v.d)) / 100, x = b * 0.05; return salida('Recibes', b - x, [['Impuesto de la empresa', e], ['Dividendo bruto', b], ['Retención de 5%', -x]], [`De ${$f(b)} te quedan <strong>${$f(b - x)}</strong>.`, v.r === 'm' ? notaUIT : '']); },
    claves: [/dividendo/], desdeTexto: h => ({ u: primero(h) })
  });

  I({
    id: 'alcabala', prioridad: 9, titulo: 'Calculadora de alcabala', corto: '3%, con las primeras 10 UIT libres.',
    desc: 'Calcula el impuesto de alcabala que paga el comprador de una casa, departamento o terreno en Perú.',
    fuentes: [F.inmueble, F.uit], ayuda: `El comprador paga 3% del precio o del autoavalúo ajustado, el que sea mayor. Las primeras 10 UIT (${$f(10 * UIT)}) no pagan. En la primera venta de una constructora solo se paga por el valor del terreno. Vence el último día hábil del mes siguiente a la compra. ${notaUIT}`,
    campos: [din('p', 'Precio de compra', 350000), din('a', 'Autoavalúo ajustado', 200000), siNo('c', '¿Se la compras a la constructora?'), din('t', 'Valor del terreno', 90000, 'Solo si compras a la constructora.')],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const b = v.c === 'si' ? pos(v.t) : Math.max(v.p, pos(v.a)), x = Math.max(0, b - 10 * UIT) * 0.03; return salida('Alcabala', x, [['Valor que se toma', b], ['Parte libre (10 UIT)', Math.min(b, 10 * UIT)], ['Parte que paga', Math.max(0, b - 10 * UIT)]], x ? `Pagas <strong>${$f(x)}</strong> a la municipalidad, o al SAT en Lima.` : 'El valor no pasa de 10 UIT: no pagas alcabala.'); },
    claves: [/alcabala/], desdeTexto: h => ({ p: primero(h) })
  });

  const predial = b => b <= 0 ? 0 : Math.min(b, 15 * UIT) * 0.002 + Math.max(0, Math.min(b, 60 * UIT) - 15 * UIT) * 0.006 + Math.max(0, b - 60 * UIT) * 0.01;
  I({
    id: 'predial', prioridad: 9, titulo: 'Impuesto predial', corto: 'De 0.2% a 1% del autoavalúo.',
    desc: 'Calcula tu impuesto predial con el autoavalúo de tus inmuebles y mira cuánto pagas por trimestre.',
    fuentes: [F.inmueble, F.uit], ayuda: `Se suman los autoavalúos de todos tus predios en el mismo distrito. Pagas 0.2% hasta 15 UIT, 0.6% desde ahí hasta 60 UIT y 1% por lo demás. La municipalidad puede cobrar un mínimo de 0.6% de la UIT (${$f(UIT * 0.006)}). Al contado vence el último día hábil de febrero; en cuotas, en febrero, mayo, agosto y noviembre. No incluye arbitrios. ${notaUIT}`,
    campos: [din('a', 'Autoavalúo total', 220000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el autoavalúo.'); const x = Math.max(UIT * 0.006, predial(v.a)); return salida('Predial del año', x, [['Hasta 15 UIT, al 0.2%', Math.min(v.a, 15 * UIT) * 0.002], ['De 15 a 60 UIT, al 0.6%', Math.max(0, Math.min(v.a, 60 * UIT) - 15 * UIT) * 0.006], ['Más de 60 UIT, al 1%', Math.max(0, v.a - 60 * UIT) * 0.01], ['Cada cuota trimestral', x / 4]], `Pagas <strong>${$f(x)}</strong> al año, más los arbitrios.`); },
    claves: [/predial|autoavaluo/], desdeTexto: h => ({ a: primero(h) })
  });
  I({
    id: 'predial-pensionista', prioridad: 10, titulo: 'Predial para jubilados y adultos mayores', corto: 'Se descuentan 50 UIT del autoavalúo.',
    desc: 'Calcula cuánto ahorras en el impuesto predial si eres pensionista o tienes 60 años o más.',
    fuentes: [F.inmueble, F.uit], ayuda: `Pensionistas y personas de 60 años o más pueden restar 50 UIT (${$f(50 * UIT)}) del autoavalúo si tienen un solo predio, viven en él y su ingreso bruto no pasa de una UIT al mes (${$f(UIT)}). Hay que pedirlo en la municipalidad. ${notaUIT}`,
    campos: [din('a', 'Autoavalúo', 330000), din('i', 'Ingreso bruto mensual', 1800), siNo('u', '¿Es tu único predio y vives ahí?', 'si')],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el autoavalúo.'); const ok = v.u === 'si' && pos(v.i) <= UIT, t = Math.max(UIT * 0.006, predial(v.a)), x = predial(v.a - 50 * UIT); return salida(ok ? 'Pagas con el beneficio' : 'Pagas sin el beneficio', ok ? x : t, [['Predial normal', t], ok && ['Ahorras', t - x]], ok ? x ? `Pagas <strong>${$f(x)}</strong> en lugar de ${$f(t)}.` : `Tu casa vale menos de 50 UIT: <strong>no pagas predial</strong>, solo arbitrios.` : 'No cumples: hace falta un solo predio, vivir en él e ingresos de hasta una UIT al mes.'); },
    claves: [/predial.*(jubilad|pensionista|adulto|mayor)|(jubilad|pensionista|adulto mayor).*predial/], desdeTexto: h => ({ a: primero(h) })
  });

  I({
    id: 'impuesto-vehicular', prioridad: 9, titulo: 'Impuesto vehicular', corto: '1% al año durante los primeros tres.',
    desc: 'Calcula el impuesto al patrimonio vehicular de tu auto en Perú: cuánto pagas, cuántos años y cuándo vence.',
    fuentes: [{ t: 'Impuesto vehicular: tasa y plazos', url: 'https://tramitesperu.com/calculadoras/impuesto-vehicular/' }, F.uit], ayuda: `Es 1% del precio de compra o del valor de la tabla del MEF, el que sea mayor. Se paga tres años, desde el año siguiente a la primera inscripción en registros. El mínimo es 1.5% de la UIT (${$f(UIT * 0.015)}). Vence el último día hábil de febrero, o en cuatro cuotas. ${notaUIT}`,
    campos: [din('p', 'Precio de compra', 65000), din('t', 'Valor en la tabla del MEF', 60000), num('y', 'Año de la primera inscripción', 2025), num('h', 'Año que quieres calcular', 2027)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const k = entero(v.h) - entero(v.y), ok = k >= 1 && k <= 3, x = Math.max(UIT * 0.015, Math.max(v.p, pos(v.t)) * 0.01); return salida('Impuesto del año', ok ? x : 0, [['Cada cuota trimestral', ok ? x / 4 : 0], ['Último año que pagas', String(entero(v.y) + 3), 'texto']], ok ? `En ${entero(v.h)} pagas <strong>${$f(x)}</strong>. Es el año ${k} de 3.` : k < 1 ? 'El impuesto empieza el año siguiente a la inscripción.' : 'Ya pasaron los tres años: este auto no paga el impuesto.'); },
    claves: [/vehicular|impuesto.*(auto|carro|vehiculo)/], desdeTexto: h => ({ p: primero(h) })
  });

  I({
    id: 'compras-del-exterior', prioridad: 9, titulo: 'Impuestos por compras del exterior', corto: 'Hasta US$ 200 no pagas.',
    desc: 'Calcula cuánto pagas de aduana por una compra de Amazon, AliExpress, Temu o Shein que llega por courier a Perú.',
    fuentes: [{ t: 'Impuestos de importación por courier', url: 'https://tramitesperu.com/calculadoras/impuestos-importacion/' }], ayuda: 'Hasta US$ 200 de valor del producto no hay impuestos. De US$ 200 a 2,000 se paga 4% de arancel y 18% de IGV e IPM, sobre el producto con flete y seguro. Libros y algunos productos no pagan arancel. Con más de tres envíos al año a tu DNI te piden RUC. El Gobierno estudia cobrar IGV también a las compras de menos de US$ 200, pero todavía no hay norma.',
    campos: [num('f', 'Precio del producto', 350, 'US$'), num('e', 'Flete', 40, 'US$'), num('s', 'Seguro', 5, 'US$'), num('t', 'Tipo de cambio', D.dolar, 'soles por dólar')],
    calcular(v) { const f = pos(v.f), t = pos(v.t); if (!f || !t) return error('Completa precio y tipo de cambio.'); if (f > 2000) return error('Más de US$ 2,000 no entra por envío simplificado: necesitas un agente de aduanas.'); const c = f + pos(v.e) + pos(v.s), a = f > 200 ? c * 0.04 : 0, i = f > 200 ? (c + a) * 0.18 : 0; return salida('Impuestos', (a + i) * t, [['Valor con flete y seguro', c, 'usd'], ['Arancel (4%)', a, 'usd'], ['IGV e IPM (18%)', i, 'usd'], ['Total de la compra', (c + a + i) * t]], f > 200 ? `Pagas <strong>${$f((a + i) * t)}</strong> de impuestos. La compra completa sale ${$f((c + a + i) * t)}.` : 'Tu compra no pasa de US$ 200: <strong>no paga impuestos</strong>.'); },
    claves: [/aduana|import|aliexpress|amazon|temu|shein|courier/], desdeTexto: h => ({ f: primero(h) })
  });

  I({
    id: 'itf', prioridad: 14, titulo: 'ITF: impuesto a las transacciones', corto: '0.005% de cada movimiento.',
    desc: 'Calcula el Impuesto a las Transacciones Financieras de un depósito, retiro o transferencia bancaria.',
    fuentes: [{ t: 'Guía de impuestos bancarios', url: 'https://www.sunat.gob.pe/orientacion/' }], ayuda: 'El ITF es 0.005% de cada depósito, retiro, transferencia o cheque: cinco céntimos por cada mil soles. La cuenta sueldo no paga. El resultado se redondea hacia abajo, de cinco en cinco céntimos, por eso un movimiento chico no paga.',
    campos: [din('m', 'Monto del movimiento', 15000), num('k', 'Movimientos iguales al mes', 4)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const x = Math.floor(v.m * 0.00005 * 20 + 1e-9) / 20, k = Math.max(1, entero(v.k)); return salida('ITF por movimiento', x, [['Al mes', x * k], ['Al año', x * k * 12]], x ? `Pagas <strong>${$f(x)}</strong> por cada movimiento.` : 'Con este monto el ITF se redondea a cero.'); },
    claves: [/\bitf\b/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'conversor-uit', prioridad: 10, titulo: 'Conversor de UIT a soles', corto: `Una UIT son ${$f(UIT)} en 2026.`,
    desc: 'Pasa UIT a soles o soles a UIT con el valor de cualquier año desde 2020.',
    fuentes: [F.uit], ayuda: `La UIT se usa para calcular impuestos, multas y topes. ${notaUIT}`,
    campos: [num('m', 'Cantidad', 7), op('t', 'Convertir', 'u', [['u', 'De UIT a soles'], ['s', 'De soles a UIT']]), op('y', 'Año', '2026', [['2026', '2026: S/ 5,500'], ['2025', '2025: S/ 5,350'], ['2024', '2024: S/ 5,150'], ['2023', '2023: S/ 4,950'], ['2022', '2022: S/ 4,600'], ['2021', '2021: S/ 4,400'], ['2020', '2020: S/ 4,300']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe una cantidad.'); const u = { 2026: UIT, 2025: 5350, 2024: 5150, 2023: 4950, 2022: 4600, 2021: 4400, 2020: 4300 }[v.y]; return v.t === 'u' ? salida('En soles', v.m * u, [['Valor de la UIT', u]], `${n(v.m)} UIT de ${v.y} son <strong>${$f(v.m * u)}</strong>.`) : salida('En UIT', v.m / u, [['Valor de la UIT', u]], `${$f(v.m)} equivalen a <strong>${n(v.m / u)} UIT</strong> de ${v.y}.`, { f: 'num', u: 'UIT' }); },
    claves: [/\buits?\b/], desdeTexto: h => primero(h) ? { m: primero(h), t: /soles a uit|en uit/.test(h.texto) ? 's' : 'u' } : {}
  });

  I({
    id: 'intereses-sunat', prioridad: 11, titulo: 'Intereses por deuda con SUNAT', corto: 'TIM de 0.9% al mes.',
    desc: 'Calcula los intereses moratorios de un impuesto que pagas tarde a la SUNAT, día por día.',
    fuentes: [F_TIM], ayuda: 'La tasa de interés moratorio es de 0.9% al mes en soles, es decir, 0.03% por día, desde el día siguiente al vencimiento hasta el pago. No se capitaliza. Las multas usan otra tasa, más baja: esta calculadora es solo para el impuesto.',
    campos: [din('m', 'Impuesto que debes', 2000), dt('a', 'Fecha de vencimiento', '2026-10-20'), dt('b', 'Fecha de pago', '2027-01-15')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.m > 0) || !a || !b || b < a) return error('Revisa el monto y las fechas.'); const d = dias(a, b), i = v.m * D.tim / 30 / 100 * d; return salida('Total a pagar', v.m + i, [['Días de atraso', d, 'entero'], ['Intereses', i], ['Cada día que pasa', v.m * D.tim / 3000]], `Con ${d} días de atraso pagas ${$f(i)} de intereses: <strong>${$f(v.m + i)}</strong> en total.`); },
    claves: [/\btim\b|interes.*sunat|deuda.*sunat/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'multa-no-declarar', prioridad: 10, titulo: 'Multa por no declarar a tiempo', corto: 'Con la rebaja de hasta 90%.',
    desc: 'Calcula la multa de SUNAT por no presentar la declaración a tiempo y cuánto baja si la corriges antes de que te notifiquen.',
    fuentes: [F_MULTA, F.uit], ayuda: `La multa del artículo 176, numeral 1, es de una UIT en el régimen general y MYPE Tributario, y de media UIT para personas y el Régimen Especial. Si declaras y pagas la multa por tu cuenta, baja 90%; si declaras sin pagarla en ese momento, 80%. Después de la notificación, 60% o 50% dentro del plazo. ${notaUIT}`,
    campos: [op('r', 'Quién eres', 'p', [['p', 'Persona o Régimen Especial'], ['g', 'Régimen general o MYPE Tributario']]), op('c', 'Situación', '90', [['90', 'Declaro y pago la multa por mi cuenta'], ['80', 'Declaro por mi cuenta y la pago después'], ['60', 'Me notificaron: declaro y pago en plazo'], ['50', 'Me notificaron: declaro en plazo, pago después'], ['0', 'Dejé pasar el plazo']])],
    calcular(v) { const m = v.r === 'g' ? UIT : UIT / 2, x = m * (1 - v.c / 100); return salida('Multa', x, [['Multa completa', m], ['Rebaja', +v.c, 'pct'], ['Ahorras', m - x]], [`Pagas <strong>${$f(x)}</strong>, más los intereses de los días de atraso.`, 'Cuanto antes la corrijas, más baja sale.']); },
    claves: [/multa.*(sunat|declar)|no declar/], desdeTexto: () => ({})
  });

  I({
    id: 'multas-de-transito', cat: 'utiles', prioridad: 9, titulo: 'Multas de tránsito', corto: 'El monto y el descuento por pronto pago.',
    desc: 'Calcula cuánto cuesta una papeleta de tránsito en Perú y cuánto pagas con el descuento de los primeros días.',
    fuentes: [{ t: 'SUTRAN: descuentos por pronto pago', url: 'https://www.gob.pe/institucion/sutran/noticias/822074-sutran-conoce-los-descuentos-por-el-pronto-pago-de-multas-de-transito' }, F.uit], ayuda: `Las leves valen 4% de la UIT, las graves 8% y las muy graves de 12% a 100%. Si pagas en los primeros cinco días hábiles, la rebaja es de 83%; después, y hasta antes de la resolución de sanción, de 67%. Las más peligrosas, como manejar ebrio, no tienen descuento. Algunas municipalidades hacen campañas propias. ${notaUIT}`,
    campos: [op('t', 'Falta', 'g', [['l', 'Leve (L)'], ['g', 'Grave (G)'], ['m12', 'Muy grave de 12%'], ['m50', 'Muy grave de 50% (M02, M03, M05)'], ['m100', 'Muy grave de 100% (M01, M04)']]), op('c', 'Cuándo pagas', '83', [['83', 'Primeros 5 días hábiles'], ['67', 'Después, antes de la resolución'], ['0', 'Con la resolución ya emitida']])],
    calcular(v) { const [p, d] = { l: [4, 1], g: [8, 1], m12: [12, 1], m50: [50, 0], m100: [100, 0] }[v.t], m = UIT * p / 100, x = m * (1 - (d ? v.c : 0) / 100); return salida('Pagas', x, [['Multa completa', m], ['Rebaja', d ? +v.c : 0, 'pct'], ['Ahorras', m - x]], d ? `Pagas <strong>${$f(x)}</strong> en lugar de ${$f(m)}.` : `Esta falta no tiene descuento: son <strong>${$f(m)}</strong>. También puedes perder la licencia.`); },
    claves: [/papeleta|multa.*transito|me pusieron una multa|luz roja/], desdeTexto: () => ({})
  });

  I({
    id: 'multa-electoral', cat: 'utiles', prioridad: 10, titulo: 'Multa por no votar', corto: 'Según la pobreza de tu distrito.',
    desc: 'Calcula la multa electoral por no votar o por no ser miembro de mesa en Perú.',
    fuentes: [{ t: 'JNE: multas por no votar 2026', url: 'https://www.gob.pe/institucion/jne/noticias/1379005-jne-recuerda-multas-por-no-votar-en-elecciones-generales-2026' }, F.uit], ayuda: `Por no votar se paga 2% de la UIT en un distrito no pobre, 1% en uno pobre y 0.5% en uno de pobreza extrema. No cumplir como miembro de mesa cuesta 5% de la UIT, sin importar el distrito. Con multas sin pagar no puedes hacer algunos trámites. Puedes pedir dispensa o justificación. ${notaUIT}`,
    campos: [op('d', 'Tu distrito', '2', [['2', 'No pobre'], ['1', 'Pobre'], ['0.5', 'Pobre extremo']]), num('k', 'Elecciones en las que no votaste', 1), num('m', 'Veces que faltaste como miembro de mesa', 0)],
    calcular(v) { const a = UIT * v.d / 100 * entero(v.k), b = UIT * 0.05 * entero(v.m); return salida('Multa', a + b, [['Por no votar', a], ['Por miembro de mesa', b]], `Debes <strong>${$f(a + b)}</strong>. Cada elección usa la UIT de su año, así que una deuda vieja puede ser menor.`); },
    claves: [/no (vote|votar|fui a votar)|multa electoral|miembro de mesa/], desdeTexto: () => ({})
  });

  I({
    id: 'retencion-igv', prioridad: 13, titulo: 'Retención de IGV de 3%', corto: 'Cuando le vendes a un agente de retención.',
    desc: 'Calcula cuánto te retiene de IGV un cliente que es agente de retención y cuánto recibes.',
    fuentes: [{ t: 'SUNAT: régimen de retenciones del IGV', url: 'https://orientacion.sunat.gob.pe/' }], ayuda: 'Los agentes de retención que designa SUNAT descuentan 3% del total de la factura, con IGV, cuando la operación pasa de S/ 700. Ese monto lo usas como crédito al declarar. No se aplica si la operación ya tiene detracción o si eres buen contribuyente.',
    campos: [din('m', 'Total de la factura, con IGV', 2360)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el total.'); const x = v.m > 700 ? v.m * 0.03 : 0; return salida('Recibes', v.m - x, [['Retención', 0 - x], ['IGV de la factura', v.m / 1.18 * 0.18]], x ? `Te retienen ${$f(x)} y recibes <strong>${$f(v.m - x)}</strong>.` : 'No pasa de S/ 700: no hay retención.'); },
    claves: [/retencion.*igv|agente de retencion/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'vencimientos-sunat', prioridad: 9, titulo: 'Vencimientos de SUNAT según tu RUC', corto: 'Tu fecha para declarar cada mes.',
    desc: 'Mira qué día vence tu declaración mensual de SUNAT con el último dígito de tu RUC.',
    fuentes: [{ t: 'Cronograma de vencimientos SUNAT', url: 'https://www.sunat.gob.pe/orientacion/cronogramas/' }], ayuda: 'La fecha depende del último dígito del RUC: primero el 0, después el 1, y luego de dos en dos. Calculamos la fecha con los días hábiles y los feriados nacionales, y coincide con las publicadas para enero de 2027. Confírmala en el cronograma oficial: SUNAT puede mover días.',
    campos: [txt('r', 'RUC o último dígito', '5'), dt('d', 'Desde', '2027-01-01')],
    calcular(v) { const m = /(\d)\s*$/.exec(v.r || ''), d = parse(v.d); if (!m || !d) return error('Escribe tu RUC o su último dígito.'); const k = +m[1], f = []; for (let j = 0; f.length < 6; j++) { const x = venceSunat(d.getFullYear(), d.getMonth() + j, k); if (x >= d) f.push(x); } const mes = x => new Date(x.getFullYear(), x.getMonth() - 1, 1).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' }); return salida('Próximo vencimiento', fecha(f[0]), f.map(x => [`Periodo de ${mes(x)}`, fecha(x), 'texto']), `Con un RUC terminado en ${k}, tu próxima declaración vence el <strong>${fecha(f[0])}</strong>.`, { f: 'texto' }); },
    claves: [/venc.*(sunat|ruc|declara)|cronograma/], desdeTexto: h => { const m = /(?:ruc|digito|termina(?:do)? en)\D*(\d+)/.exec(h.texto); return m ? { r: m[1] } : {}; }
  });
})();
