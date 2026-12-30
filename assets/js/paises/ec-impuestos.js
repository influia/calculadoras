/* Ecuador: SRI, IVA, renta, retenciones, herencias, vehículos y compras del exterior */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, entero, pos, porTabla, renta, rebaja, rentaEmpleado, dias, fecha, venceSri, diaSri, error, salida, R, din, pct, txt, num, op, siNo, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const conM = h => ({ m: primero(h) });

  I({
    id: 'iva', prioridad: 10, titulo: 'Calculadora de IVA en Ecuador (15%)', tituloCorto: 'IVA 15%', corto: 'Sumar o sacar el IVA de un precio.',
    desc: 'Suma el IVA a un precio o sácalo de un total, con la tarifa de 15% y las reducidas.',
    fuentes: [F.calendario], ayuda: 'La tarifa general es de 15%. Los materiales de construcción pagan 5% y los servicios turísticos bajan a 8% en los feriados que fija un decreto. Los alimentos sin procesar, las medicinas, la educación y otros productos van con 0%.',
    campos: [din('m', 'Monto', 100), op('q', '¿Qué quieres hacer?', 's', [['s', 'Sumar el IVA'], ['r', 'Sacar el IVA de un total']]), op('t', 'Tarifa', '15', [['15', '15%, general'], ['8', '8%, turismo en feriados'], ['5', '5%, materiales de construcción']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const k = +v.t / 100, b = v.q === 's' ? v.m : v.m / (1 + k), i = b * k; return salida(v.q === 's' ? 'Total con IVA' : 'Precio sin IVA', v.q === 's' ? b + i : b, [['IVA', i], ['Precio sin IVA', b], ['Total', b + i]], `El IVA es de <strong>${$f(i)}</strong>.`); },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), q: /sacar|sin iva|incluid|desglos/.test(h.texto) ? 'r' : undefined })
  });

  I({
    id: 'iva-mensual', prioridad: 15, titulo: 'Declaración mensual de IVA', tituloCorto: 'IVA del mes', corto: 'Ventas menos compras y retenciones.',
    desc: 'Calcula cuánto IVA pagas al SRI en el mes, restando el de tus compras y las retenciones que te hicieron.',
    fuentes: [F.calendario, F.retIva], ayuda: 'Al IVA de tus ventas le restas el IVA de tus compras con factura y las retenciones de IVA recibidas. Si da negativo, el saldo queda a favor para el mes siguiente. La cuenta supone que todas tus ventas llevan 15%: si también vendes con 0%, solo puedes usar una parte del IVA de compras.',
    campos: [din('m', 'Ventas del mes, sin IVA', 3000), din('c', 'Compras del mes, sin IVA', 1200), din('r', 'Retenciones de IVA recibidas', 0), din('s', 'Saldo a favor del mes anterior', 0)],
    calcular(v) { const a = pos(v.m) * 0.15, b = pos(v.c) * 0.15, t = a - b - pos(v.r) - pos(v.s); return salida(t >= 0 ? 'Pagas al SRI' : 'Te queda a favor', Math.abs(t), [['IVA de ventas', a], ['IVA de compras', 0 - b], pos(v.r) && ['Retenciones', 0 - v.r], pos(v.s) && ['Saldo anterior', 0 - v.s]], t >= 0 ? `Aparta <strong>${$f(t)}</strong> para la declaración.` : `Tienes <strong>${$f(-t)}</strong> para usar el próximo mes.`); },
    claves: [/iva.*(mensual|declar|ventas|compras)|declar.*iva/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'vencimientos-sri', prioridad: 11, titulo: 'Cuándo vence tu declaración en el SRI', tituloCorto: 'Vencimientos del SRI', corto: 'Según el noveno dígito de tu RUC.',
    desc: 'Pon tu RUC o cédula y mira el día en que vencen el IVA y el impuesto a la renta.',
    fuentes: [F.calendario], ayuda: 'El plazo depende del noveno dígito: el 1 vence el día 10, el 2 el día 12 y así hasta el 0, que vence el 28. El IVA mensual se declara al mes siguiente, y el semestral en enero y julio. La renta de personas se declara en marzo. Si cae en fin de semana o feriado, pasamos la fecha al siguiente día hábil. Los negocios RIMPE tienen su propio calendario.',
    campos: [txt('r', 'RUC, cédula o solo el noveno dígito', '1712345678001'), op('q', 'Declaración', 'm', [['m', 'IVA mensual'], ['s', 'IVA semestral'], ['r', 'Renta de personas']])],
    calcular(v) { const s = String(v.r || '').replace(/\D/g, ''), g = s.length === 1 ? +s : s.length >= 10 ? +s[8] : NaN; if (!isFinite(g)) return error('Escribe los 10 números de la cédula, los 13 del RUC o solo el noveno dígito.'); const h = new Date(); h.setHours(0, 0, 0, 0); const d = venceSri(g, h, v.q === 's' ? [1, 7] : v.q === 'r' ? [3] : null); return salida('Próximo vencimiento', fecha(d), [['Noveno dígito', String(g), 'texto'], ['Día fijo de cada período', diaSri(g), 'num'], ['Faltan', dias(h, d), 'num', 'días']], `Te toca hasta el <strong>${fecha(d)}</strong>. No esperes al último día: la página del SRI suele ponerse lenta.`, { f: 'texto' }); },
    claves: [/venc.*(sri|ruc|iva|declar)|cuando (declaro|vence)|noveno digito/], desdeTexto: h => ({ r: (/\d{10,13}/.exec(h.texto) || [])[0] })
  });

  const anioIR = () => op('y', 'Año de los ingresos', '2027', [['2027', '2027'], ['2026', '2026, se declara en marzo de 2027']]);
  I({
    id: 'impuesto-renta', prioridad: 9, titulo: 'Calculadora de impuesto a la renta en Ecuador', tituloCorto: 'Impuesto a la renta', corto: 'Con las tablas de 2026 y 2027.',
    desc: 'Calcula tu impuesto a la renta como persona natural, con gastos deducibles, rebaja por gastos personales y retenciones.',
    fuentes: [F.renta, F.gastos], ayuda: `Se parte de tus ingresos del año sin IVA, se restan los costos de tu actividad y los aportes al IESS, y se aplica la tabla. Al resultado se le resta la rebaja: 18% de tus gastos personales, con un tope según tus cargas. Los décimos no pagan renta. En 2027 no pagas si tu base no pasa de ${$f(D.renta[2027][1][0])}; en 2026, de ${$f(D.renta[2026][1][0])}. La rebaja usa la canasta de enero de 2026.`,
    campos: [anioIR(), din('m', 'Ingresos del año', 24000), din('c', 'Costos y gastos de tu actividad', 3000), din('a', 'Aportes al IESS del año', 1500), din('g', 'Gastos personales con factura', 5000), num('k', 'Cargas familiares', 0), din('r', 'Retenciones que ya te hicieron', 0)],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe tus ingresos.'); const b = pos(v.m - pos(v.c) - pos(v.a)), c = renta(b, v.y), r = rebaja(v.g, v.k), q = Math.min(c.x, r.x), i = c.x - q, t = i - pos(v.r);
      return salida(t >= 0 ? 'Impuesto a pagar' : 'Saldo a tu favor', Math.abs(t), [['Base imponible', b], ['Impuesto según la tabla', c.x], ['Rebaja por gastos personales', 0 - q], pos(v.r) && ['Retenciones', 0 - v.r], ['Porcentaje del último tramo', c.p, 'pct'], ['Impuesto sobre tus ingresos', i / v.m * 100, 'pct']], !c.x ? 'Con esos números no pagas impuesto a la renta.' : t < 0 ? `Te retuvieron de más: puedes pedir la devolución de <strong>${$f(-t)}</strong>.` : `Te toca pagar <strong>${$f(t)}</strong>.`);
    },
    claves: [/impuesto a la renta|\brenta\b/], desdeTexto: conM
  });

  I({
    id: 'retencion-sueldo', prioridad: 14, titulo: 'Impuesto a la renta que te descuentan del sueldo', tituloCorto: 'Renta en tu sueldo', corto: 'Lo que retiene la empresa cada mes.',
    desc: 'Calcula cuánto te retiene la empresa por mes de impuesto a la renta y cuánto baja si presentas tus gastos personales.',
    fuentes: [F.renta, F.gastos], ayuda: 'La empresa proyecta tu ingreso del año, resta el 9,45% del IESS, aplica la tabla de 2027 y divide para 12. Con el formulario de gastos personales se descuenta la rebaja. Si tienes otro trabajo, súmalo: los ingresos se juntan.',
    campos: [din('s', 'Sueldo por mes', 1800), din('o', 'Otros ingresos del año', 0), din('g', 'Gastos personales del año', 6000), num('k', 'Cargas familiares', 1)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const r = rentaEmpleado(v.s, v.g, v.k, v.o), z = rentaEmpleado(v.s, 0, 0, v.o); return salida('Te retienen por mes', r.x / 12, [['Base del año', r.base], ['Impuesto del año', r.x], ['Sin declarar gastos, por mes', z.x / 12], ['Ahorro por declararlos, al año', z.x - r.x]], z.x ? `Presentar tus gastos te ahorra <strong>${$f(z.x - r.x)}</strong> en el año.` : 'Con ese sueldo no pagas impuesto a la renta.'); },
    claves: [/(retien|retencion|descuent).*(sueldo|renta)/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'gastos-personales', prioridad: 12, titulo: 'Rebaja por gastos personales', tituloCorto: 'Gastos personales', corto: 'Hasta cuánto te conviene facturar.',
    desc: 'Calcula la rebaja de tu impuesto a la renta por gastos de vivienda, salud, educación, comida, ropa y turismo.',
    fuentes: [F.gastos, F.renta], ayuda: `La rebaja es 18% de tus gastos con factura, hasta un tope de canastas básicas: 7 sin cargas, 9 con una, 11 con dos, 14 con tres, 17 con cuatro y 20 con cinco o más. Usamos la canasta de enero de 2026 (${$f(D.canastaRebaja)}); la de 2027 se conoce en enero. Quien tiene discapacidad o una enfermedad catastrófica llega a 100 canastas.`,
    campos: [din('g', 'Gastos personales del año', 6000), num('k', 'Cargas familiares', 1), siNo('d', '¿Discapacidad o enfermedad catastrófica?')],
    calcular(v) { const r = v.d === 'si' ? { k: 100, tope: 100 * D.canastaRebaja, x: Math.min(pos(v.g), 100 * D.canastaRebaja) * 0.18 } : rebaja(v.g, v.k); return salida('Rebaja de tu impuesto', r.x, [['Gasto máximo que cuenta', r.tope], ['Rebaja máxima', r.tope * 0.18], ['Canastas', r.k, 'num'], ['Te falta facturar para el máximo', pos(r.tope - pos(v.g))]], [`Pagas hasta <strong>${$f(r.x)}</strong> menos.`, 'La rebaja solo sirve si tienes impuesto que pagar: no se devuelve en efectivo.']); },
    claves: [/gastos personales|cargas familiares|rebaja/], desdeTexto: h => ({ g: primero(h), k: h.hijos || undefined })
  });

  const RET = { hon: ['Honorarios de un profesional', 10, 100], obra: ['Servicio donde pesa la mano de obra', 3, 70], bien: ['Venta de productos', 2, 30], trans: ['Transporte de carga o pasajeros', 1, 70], arr: ['Arriendo de un local u oficina', 10, 100], emp: ['Emprendedor RIMPE, venta de productos', 1, 30], emps: ['Emprendedor RIMPE, servicios', 1, 70] };
  I({
    id: 'factura-con-retenciones', prioridad: 12, titulo: 'Cuánto recibes de una factura con retenciones', tituloCorto: 'Factura con retenciones', corto: 'Renta e IVA que te retiene la empresa.',
    desc: 'Calcula cuánto te depositan por una factura después de las retenciones de impuesto a la renta y de IVA.',
    fuentes: [F.retencion, F.retIva], ayuda: 'La retención de renta se calcula sobre el valor sin IVA: 10% en honorarios y arriendos, 3% en servicios con mano de obra, 2% en productos y 1% en transporte y emprendedores RIMPE. La de IVA es 30% en productos, 70% en servicios y 100% en honorarios o arriendos de personas sin contabilidad. No es plata perdida: la descuentas en tus declaraciones. Las personas particulares no retienen.',
    campos: [din('m', 'Valor de la factura, sin IVA', 500), op('q', 'Qué facturas', 'hon', Object.entries(RET).map(([k, x]) => [k, x[0]])), siNo('i', '¿Lleva IVA de 15%?', 'si')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const [, r, w] = RET[v.q], i = v.i === 'si' ? v.m * 0.15 : 0, a = v.m * r / 100, b = i * w / 100, t = v.m + i - a - b; return salida('Te depositan', t, [['Total de la factura', v.m + i], [`Retención de renta (${r}%)`, 0 - a], i && [`Retención de IVA (${w}%)`, 0 - b], i && ['IVA que te queda por declarar', i - b]], `De una factura de ${$f(v.m + i)} recibes <strong>${$f(t)}</strong>. Pide el comprobante de retención: lo usas en tu declaración.`); },
    claves: [/retencion|retienen|factura|honorario/], desdeTexto: h => ({ m: primero(h) })
  });

  const popular = x => D.popular.find(([h]) => x <= h), empre = x => porTabla(x, D.emprendedor);
  I({
    id: 'rimpe-negocio-popular', prioridad: 13, titulo: 'RIMPE negocio popular: cuánto pagas', tituloCorto: 'RIMPE negocio popular', corto: 'Una cuota por año, hasta 60 dólares.',
    desc: 'Mira cuánto paga por año un negocio popular del RIMPE según sus ventas y cuándo pasa a ser emprendedor.',
    fuentes: [F.popular, { t: 'Deley: tabla RIMPE 2026', url: 'https://deley.ec/guias/tabla-rimpe-2026' }], ayuda: 'Es para personas con ventas de hasta 20.000 dólares por año. La cuota se paga una vez al año y va de 0 a 60 dólares. Emiten notas de venta y no cobran IVA aparte.',
    campos: [din('m', 'Ventas por mes', 1200)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ventas.'); const y = v.m * 12, p = popular(y); return p ? salida('Pagas por año', p[1], [['Ventas del año', y], ['Te falta para llegar al límite', 20000 - y], ['Por mes equivale a', p[1] / 12]], p[1] ? `Con ${$f(y)} de ventas pagas <strong>${$f(p[1])}</strong> una vez al año.` : 'Con esas ventas la cuota es cero, pero igual tienes que declarar.') : y <= 300000 ? salida('Pasas a emprendedor. Pagarías por año', empre(y).x, [['Ventas del año', y], ['Te pasas del límite por', y - 20000]], 'Con más de 20.000 dólares por año ya no eres negocio popular: tienes que facturar con IVA.') : error('Con esas ventas estás en el régimen general.'); },
    claves: [/negocio popular|\brimpe\b|tienda/], desdeTexto: conM
  });

  I({
    id: 'rimpe-emprendedor', prioridad: 14, titulo: 'RIMPE emprendedor: cuánto pagas', tituloCorto: 'RIMPE emprendedor', corto: 'De 1% a 2% de tus ventas.',
    desc: 'Calcula el impuesto a la renta de un emprendedor del RIMPE según sus ventas del año.',
    fuentes: [F.rimpe, { t: 'Deley: tabla RIMPE 2026', url: 'https://deley.ec/guias/tabla-rimpe-2026' }], ayuda: 'Es para ventas de hasta 300.000 dólares por año. Se paga un valor fijo más un porcentaje de lo que pasa de cada tramo: 1%, 1,25%, 1,5%, 1,75% y 2%. Se calcula sobre las ventas, sin restar costos. El IVA se declara aparte.',
    campos: [din('m', 'Ventas del año, sin IVA', 60000), din('r', 'Retenciones de renta recibidas', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ventas.'); if (v.m > 300000) return error('Con más de 300.000 dólares por año pasas al régimen general.'); if (v.m <= 20000) return error('Con ventas de hasta 20.000 dólares puedes ser negocio popular: usa esa calculadora.'); const c = empre(v.m), t = c.x - pos(v.r); return salida(t >= 0 ? 'Pagas por año' : 'Saldo a tu favor', Math.abs(t), [['Impuesto', c.x], ['Porcentaje de tu tramo', c.p, 'pct'], ['Impuesto sobre las ventas', c.x / v.m * 100, 'pct'], ['Por mes equivale a', c.x / 12]], `Con ${$f(v.m)} de ventas el impuesto es de <strong>${$f(c.x)}</strong>.`); },
    claves: [/rimpe.*emprend|emprendedor/], desdeTexto: conM
  });

  I({
    id: 'que-regimen-conviene', cat: 'negocios', prioridad: 8, titulo: 'Régimen RIMPE o general: qué te toca', tituloCorto: 'RIMPE o régimen general', corto: 'Compara el impuesto según tus ventas.',
    desc: 'Mira en qué régimen del SRI entra tu negocio según lo que vendes y cuánto pagarías en cada uno.',
    fuentes: [F.rimpe, F.popular, F.renta], ayuda: 'Hasta 20.000 dólares de ventas por año eres negocio popular y hasta 300.000, emprendedor. El régimen lo asigna el SRI según tus ventas y actividad: no se elige libremente. Algunas actividades, como los servicios profesionales, quedan en el general. El general se calcula sobre la ganancia, con la tabla de 2027 y sin gastos personales.',
    campos: [din('m', 'Ventas del año', 45000), din('c', 'Costos y gastos del año', 32000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ventas.'); const g = pos(v.m - pos(v.c)), z = renta(g).x, p = popular(v.m), e = v.m <= 300000 && !p ? empre(v.m).x : null, x = p ? p[1] : e ?? z; return salida(p ? 'Negocio popular: pagas' : e != null ? 'Emprendedor: pagas' : 'Régimen general: pagas', x, [['En el régimen general sería', z], ['Tu ganancia', g], ['Impuesto sobre la ganancia', g ? x / g * 100 : 0, 'pct'], ['¿Cobras IVA?', p ? 'No, con nota de venta' : 'Sí, con factura', 'texto']], x > z ? 'En tu caso el RIMPE cuesta más que el general, porque se calcula sobre las ventas y no sobre la ganancia.' : `En el régimen que te toca pagas <strong>${$f(z - x)}</strong> menos que en el general.`); },
    claves: [/regimen/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  const PAR = [['m', 'Hijo menor de 18 o con discapacidad'], ['h', 'Hijo mayor, madre o padre'], ['o', 'Cónyuge, hermano u otra persona']];
  I({
    id: 'impuesto-herencia', prioridad: 13, titulo: 'Impuesto a la herencia en Ecuador', tituloCorto: 'Impuesto a la herencia', corto: 'Según lo que recibes y el parentesco.',
    desc: 'Calcula cuánto paga cada heredero en 2027 y cuánto tiempo tiene para declarar.',
    fuentes: [F.herencia, F.herencia27], ayuda: `Cada heredero paga por lo que recibe, después de restar deudas y gastos de sepelio. Hasta ${$f(D.herencia[1][0])} no se paga. Hijos y padres pagan la mitad. Los hijos menores de edad o con discapacidad no pagan. Hay seis meses para declarar desde que se acepta la herencia.`,
    campos: [din('m', 'Valor que recibes', 150000), din('d', 'Tu parte de deudas y gastos', 0), op('p', 'Tu parentesco', 'h', PAR)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const b = pos(v.m - pos(v.d)), c = porTabla(b, D.herencia), x = v.p === 'm' ? 0 : v.p === 'h' ? c.x / 2 : c.x; return salida('Pagas', x, [['Base', b], ['Impuesto según la tabla', c.x], ['Rebaja por parentesco', x - c.x], ['Sobre lo que recibes', x / v.m * 100, 'pct']], v.p === 'm' ? 'Los hijos menores de edad o con discapacidad no pagan.' : x ? `Te toca pagar <strong>${$f(x)}</strong>. Declara dentro de los seis meses de aceptar la herencia.` : 'No pagas impuesto, pero revisa si igual tienes que declarar.'); },
    claves: [/herencia|heredar|heredero|legado/], desdeTexto: conM
  });

  I({
    id: 'impuesto-donacion', prioridad: 19, titulo: 'Impuesto por una donación', tituloCorto: 'Impuesto por donación', corto: 'Cuando te regalan una casa, un carro o dinero.',
    desc: 'Calcula el impuesto de una donación en 2027, sumando otras que hayas recibido en el mismo año.',
    fuentes: [F.herencia, F.herencia27], ayuda: 'Usa la misma tabla que las herencias, pero la rebaja para hijos y padres es solo para herencias y legados. Las donaciones de un mismo año se suman en una declaración. Se paga antes de inscribir la escritura.',
    campos: [din('m', 'Valor de la donación', 120000), din('o', 'Otras donaciones recibidas en el año', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const b = v.m + pos(v.o), c = porTabla(b, D.herencia); return salida('Paga quien recibe', c.x, [['Total de donaciones del año', b], ['Hasta aquí no se paga', D.herencia[1][0]], ['Porcentaje del último tramo', c.p, 'pct']], c.x ? `El impuesto es de <strong>${$f(c.x)}</strong>.` : 'No hay impuesto porque no pasa el monto libre.'); },
    claves: [/donacion|donar|regal/], desdeTexto: conM
  });

  I({
    id: 'isd', prioridad: 15, titulo: 'Impuesto a la salida de divisas (ISD)', tituloCorto: 'Salida de divisas', corto: '5% al enviar o gastar afuera.',
    desc: 'Calcula el ISD al transferir dinero al exterior, comprar con tarjeta en otro país o viajar con efectivo.',
    fuentes: [F.isd, { t: 'El Comercio: claves del ISD', url: 'https://www.elcomercio.com/actualidad/negocios/conozca-claves-impuesto-salida-divisas-isd-ecuador-cambios-para-2025/' }], ayuda: `La tarifa es de 5%. Con tarjeta de crédito o débito no pagas hasta ${$f(D.isdTarjeta)} por año, y lo que pasa paga 5%. En envíos y transferencias hay un monto libre de tres salarios básicos por quincena. En efectivo, un adulto puede llevar tres salarios básicos y cada menor, uno. Algunos pagos de estudios y tratamientos médicos tienen exoneración con trámite: consulta en el SRI.`,
    campos: [din('m', 'Monto', 3000), op('q', 'Cómo sale el dinero', 't', [['t', 'Transferencia al exterior'], ['c', 'Tarjeta, total del año'], ['e', 'Efectivo en un viaje']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const l = v.q === 'c' ? D.isdTarjeta : D.sbu * 3, b = pos(v.m - l), x = b * 0.05; return salida('Pagas de ISD', x, [['Monto libre', l], ['Parte que paga', b], ['Total que sale de tu bolsillo', v.m + x]], x ? `Se cobra 5% sobre ${$f(b)}: <strong>${$f(x)}</strong>.` : 'No pagas ISD porque no pasas el monto libre.'); },
    claves: [/\bisd\b|salida de divisas|(enviar|transferir).*(exterior|afuera)/], desdeTexto: h => ({ m: primero(h), q: /tarjeta/.test(h.texto) ? 'c' : /efectivo|viaj/.test(h.texto) ? 'e' : undefined })
  });

  I({
    id: 'impuesto-vehiculos', prioridad: 14, titulo: 'Impuesto a los vehículos del SRI', tituloCorto: 'Impuesto a los vehículos', corto: 'De 0,5% a 6% según el avalúo.',
    desc: 'Calcula el impuesto anual a la propiedad de tu carro o moto según el avalúo del SRI.',
    fuentes: [F.vehiculo], ayuda: 'Se paga una vez al año con la matrícula. La tabla empieza en 0,5% y llega a 6% de lo que pasa de 24.000 dólares. Busca tu avalúo en la página del SRI con la placa: no es lo que pagaste, sino el valor que baja cada año. Los adultos mayores y las personas con discapacidad tienen una rebaja con trámite.',
    campos: [din('m', 'Avalúo del vehículo', 12000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el avalúo.'); const c = porTabla(v.m, D.vehiculo); return salida('Impuesto por año', c.x, [['Porcentaje de tu tramo', c.p, 'pct'], ['Sobre el avalúo', c.x / v.m * 100, 'pct'], ['Si el avalúo baja 10%', porTabla(v.m * 0.9, D.vehiculo).x]], `El impuesto es de <strong>${$f(c.x)}</strong>. Falta sumar la tasa de matrícula y otros rubros.`); },
    claves: [/impuesto.*(vehicul|carro|auto|moto)/], desdeTexto: conM
  });

  I({
    id: 'plusvalia', prioridad: 16, titulo: 'Plusvalía al vender una casa o terreno', tituloCorto: 'Plusvalía municipal', corto: '10% de la ganancia, menos por cada año.',
    desc: 'Calcula el impuesto municipal a la utilidad cuando vendes un inmueble en Ecuador.',
    fuentes: [{ t: 'Hacecuentas: plusvalía de inmuebles', url: 'https://hacecuentas.com/ec/calculadora-impuesto-plusvalia-inmueble-ecuador' }, { t: 'Municipio de Cuenca: impuesto a las utilidades y plusvalía', url: 'https://www.gob.ec/gadm-cuenca/tramites/financiero-impuesto-utilidades-plusvalia-gad-cuenca' }], ayuda: 'Lo paga quien vende. A la ganancia se le restan las mejoras con respaldo y 5% por cada año que tuviste el inmueble, desde el segundo. Sobre el resto se paga 10%. Con más de 20 años no se paga. Cada municipio puede tener reglas propias: confirma con el tuyo.',
    campos: [din('m', 'Precio de venta', 110000), din('c', 'Lo que te costó', 70000), din('j', 'Mejoras con respaldo', 5000), num('y', 'Años que fue tuyo', 8, 'años')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const g = pos(v.m - pos(v.c) - pos(v.j)), y = entero(v.y), d = y > 20 ? 100 : Math.min(100, Math.max(0, y - 1) * 5), b = g * (1 - d / 100), x = b * 0.1; return salida('Pagas de plusvalía', x, [['Ganancia', g], ['Rebaja por años', d, 'pct'], ['Base', b]], x ? `El municipio cobraría <strong>${$f(x)}</strong>.` : 'No hay plusvalía que pagar.'); },
    claves: [/plusvalia|vender.*(casa|terreno|departamento)/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], y: h.anios })
  });

  I({
    id: 'compras-4x4', prioridad: 13, titulo: 'Compras por internet 4x4: cuánto pagas', tituloCorto: 'Compras 4x4', corto: 'La tasa de 20 dólares por paquete.',
    desc: 'Calcula cuánto te cuesta traer un paquete del exterior con el régimen 4x4 y cuánto cupo te queda en el año.',
    fuentes: [{ t: 'El Comercio: régimen 4x4 y sus límites', url: 'https://www.elcomercio.com/actualidad/negocios/cuando-aplica-regimen-4x4-limite-para-compras-courier/' }, { t: 'Primicias: la tasa de 20 dólares', url: 'https://www.primicias.ec/economia/tasa-usd-20-compras-4x4-couriers-han-cerrado-otros-han-diversificado-negocio-121657/' }], ayuda: 'El régimen 4x4 es para paquetes de uso personal de hasta 4 kilos y 400 dólares. Pagan 20 dólares por paquete más 0,5% para el Fodinfa. Hay un cupo de 1.600 dólares por persona y por año. No entran celulares. El flete depende del courier: si lo pones, se suma.',
    campos: [din('m', 'Valor de la compra', 120), num('k', 'Peso', 2, 'kg'), din('f', 'Flete del courier', 15), din('u', 'Cupo que ya usaste este año', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); if (v.m > 400 || v.k > 4) return error('Pasa los 400 dólares o los 4 kilos: no entra en el 4x4 y paga aranceles e IVA de una importación común.'); const x = 20 + v.m * 0.005, t = v.m + x + pos(v.f), q = 1600 - pos(v.u) - v.m; return salida('Costo total', t, [['Tasa del paquete', 20], ['Fodinfa', v.m * 0.005], ['Flete', pos(v.f)], ['Recargo sobre la compra', (t / v.m - 1) * 100, 'pct'], ['Cupo que te queda', pos(q)]], q < 0 ? 'Con esta compra pasas el cupo anual de 1.600 dólares: no podrías traerla por 4x4.' : `El paquete te cuesta <strong>${$f(t)}</strong>. Como la tasa es fija, conviene juntar varias cosas en un envío.`); },
    claves: [/4x4|courier|temu|amazon|shein|compra.*(internet|exterior)/], desdeTexto: conM
  });
})();
