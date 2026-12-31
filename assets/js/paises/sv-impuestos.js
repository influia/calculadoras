/* El Salvador: IVA, renta y otros impuestos */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, renta, planilla, parse, dias, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'impuestos' }, d));
  const conM = h => ({ m: primero(h) });

  T({
    id: 'iva', prioridad: 9, titulo: 'Calculadora de IVA en El Salvador', tituloCorto: 'IVA', corto: 'Suma o saca el 13%.',
    desc: 'Agrega el 13% de IVA a un precio o sepáralo de un total que ya lo incluye.',
    fuentes: [F.iva], ayuda: 'El IVA es 13%. Para sacarlo de un total no se resta 13%: se divide entre 1.13. Por eso el IVA dentro de 113 dólares es 13 y no 14.69.',
    campos: [din('m', 'Monto', 100), op('q', '¿Qué quieres hacer?', 's', [['s', 'Sumar el IVA'], ['r', 'Separar el IVA de un total']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const b = v.q === 's' ? v.m : v.m / 1.13, i = b * 0.13; return salida(v.q === 's' ? 'Total con IVA' : 'Precio sin IVA', v.q === 's' ? b + i : b, [['Sin IVA', b], ['IVA (13%)', i], ['Con IVA', b + i]], `El IVA es de <strong>${$f(i)}</strong>.`); },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), q: /sin iva|sacar|quitar|separar|incluido/.test(h.texto) ? 'r' : 's' })
  });

  T({
    id: 'iva-mensual', prioridad: 13, titulo: 'IVA del mes: cuánto pagas a Hacienda', tituloCorto: 'IVA del mes', corto: 'Débito menos crédito fiscal.',
    desc: 'Calcula el IVA a pagar en el mes con tus ventas, tus compras, las retenciones y el saldo a favor.',
    fuentes: [F.iva, F.ret], ayuda: 'Se resta el IVA de tus compras con comprobante de crédito fiscal al IVA de tus ventas. También se descuenta lo que ya te retuvieron: 1% de un gran contribuyente y 2% de los cobros con tarjeta. Si queda a favor, pasa al mes siguiente. Escribe los montos sin IVA.',
    campos: [din('a', 'Ventas del mes, sin IVA', 5000), din('b', 'Compras del mes, sin IVA', 3000), din('r', 'Retenciones y anticipos', 30), din('f', 'Saldo a favor del mes anterior', 0)],
    calcular(v) { const d = pos(v.a) * 0.13, c = pos(v.b) * 0.13, x = d - c - pos(v.r) - pos(v.f); return salida(x >= 0 ? 'IVA a pagar' : 'Saldo a favor', Math.abs(x), [['Débito fiscal, de tus ventas', d], ['Crédito fiscal, de tus compras', 0 - c], ['Retenciones y anticipos', 0 - pos(v.r)], ['Saldo anterior', 0 - pos(v.f)]], x >= 0 ? `Tienes que pagar <strong>${$f(x)}</strong> este mes.` : `Este mes no pagas: te quedan <strong>${$f(-x)}</strong> a favor.`); },
    claves: [/iva.*(mes|pagar|mensual)|credito fiscal|debito fiscal/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  /* Renta del año de una persona: hasta 9.100 dólares va una deducción fija; más arriba, médicos y colegiaturas */
  const anual = (bruto, isss, afp, med, col, don) => { const neta = pos(bruto - isss - afp), fija = bruto <= 9100, ded = fija ? 1600 : Math.min(800, pos(med)) + Math.min(800, pos(col)) + Math.min(pos(don), neta * 0.2), b = pos(neta - ded), r = renta(b, 'anual'); return { neta, fija, ded, base: b, x: r.x, p: r.p }; };
  const descAnual = s => ({ isss: Math.min(s, D.topeIsss) * 0.03 * 12, afp: s * 0.0725 * 12 });
  T({
    id: 'renta-anual', prioridad: 11, titulo: 'Calculadora de renta anual', tituloCorto: 'Renta anual', corto: 'Lo que pagas o te devuelven en abril.',
    desc: 'Calcula tu impuesto sobre la renta del año y mira si te toca pagar o si Hacienda te devuelve.',
    fuentes: [F.rentaAnual, F.deducciones], ayuda: 'La renta de 2026 se declara hasta el 30 de abril de 2027. Si ganaste hasta 9,100 dólares en el año se aplica una deducción fija de 1,600. Si ganaste más, puedes restar gastos médicos y colegiaturas, hasta 800 dólares cada uno, y donaciones. Guarda las facturas a tu nombre. Hasta 6,600 de renta neta no se paga.',
    campos: [din('m', 'Salario por mes', 1000), din('a', 'Gastos médicos del año', 500), din('b', 'Colegiaturas del año', 800), din('r', 'Renta que te retuvieron (vacío: la estimamos)', '')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu salario.'); const d = descAnual(v.m), x = anual(v.m * 12, d.isss, d.afp, v.a, v.b), r = v.r > 0 ? v.r : planilla(v.m).renta * 12, z = r - x.x; return salida(z >= 0 ? 'Te devuelven' : 'Te falta pagar', Math.abs(z), [['Ingreso del año', v.m * 12], ['ISSS y AFP', 0 - d.isss - d.afp], ['Deducciones', 0 - x.ded], ['Base del impuesto', x.base], ['Impuesto del año', x.x], ['Ya te retuvieron', r]], z >= 0 ? `Hacienda te devolvería cerca de <strong>${$f(z)}</strong>.` : `Tendrías que pagar cerca de <strong>${$f(-z)}</strong>.`); },
    claves: [/renta (anual|del ano)|declara.*renta|declaracion|\brenta\b/], desdeTexto: h => conM(h)
  });

  T({
    id: 'deducciones-de-renta', prioridad: 16, titulo: 'Cuánto te ahorran tus facturas en la renta', tituloCorto: 'Médicos y colegiaturas', corto: 'Hasta 800 dólares de cada gasto.',
    desc: 'Mira cuánto baja tu impuesto sobre la renta si declaras gastos médicos, colegiaturas y donaciones.',
    fuentes: [F.deducciones, F.rentaAnual], ayuda: 'Solo sirve si ganas más de 9,100 dólares por año: por debajo se aplica una deducción fija de 1,600 sin presentar facturas. Médicos y medicinas con receta, hasta 800. Colegiaturas propias o de hijos de hasta 25 años, hasta 800. Las donaciones, hasta 20% de la renta neta.',
    campos: [din('m', 'Ingreso del año', 15000), din('a', 'Gastos médicos', 600), din('b', 'Colegiaturas', 900), din('c', 'Donaciones', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu ingreso.'); const d = descAnual(v.m / 12), a = anual(v.m, d.isss, d.afp, 0, 0, 0), b = anual(v.m, d.isss, d.afp, v.a, v.b, v.c); return salida('Pagas menos', a.x - b.x, [['Impuesto sin facturas', a.x], ['Impuesto con facturas', b.x], ['Puedes restar', b.ded], ['Tu tramo', a.p, 'pct']], b.fija ? 'Con ese ingreso ya tienes la deducción fija de 1,600 dólares: las facturas no suman.' : `Guardar las facturas te ahorra <strong>${$f(a.x - b.x)}</strong>.`); },
    claves: [/deducci|gastos medicos|colegiatura|factura.*renta/], desdeTexto: conM
  });

  T({
    id: 'recalculo-de-renta', prioridad: 14, titulo: 'Recálculo de renta de junio y diciembre', tituloCorto: 'Recálculo de renta', corto: 'Por qué ese mes te descuentan distinto.',
    desc: 'Calcula el ajuste de renta que hace tu empresa en junio o en diciembre con lo que ganaste en el período.',
    fuentes: [F.renta], ayuda: 'Dos veces por año la empresa suma lo que ganaste y lo que te retuvo, y corrige la diferencia. En junio usa los primeros seis meses, y en diciembre todo el año. Si ganaste siempre lo mismo, el ajuste es de centavos. Con comisiones u horas extra cambia más. Resta ISSS y AFP antes de escribir lo ganado.',
    campos: [op('q', 'Mes', 'diciembre', [['junio', 'Junio'], ['diciembre', 'Diciembre']]), din('m', 'Ganado en el período, menos ISSS y AFP', 11500), din('r', 'Renta retenida en los meses anteriores', 750)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe lo que ganaste.'); const x = renta(v.m, v.q), d = x.x - pos(v.r); return salida('Te retienen ese mes', pos(d), [['Impuesto del período', x.x], ['Ya te retuvieron', pos(v.r)], ['Tramo', x.p, 'pct'], d < 0 && ['Te retuvieron de más', -d]], d >= 0 ? `En ${v.q} te descuentan <strong>${$f(d)}</strong>.` : `En ${v.q} no te descuentan. Los ${$f(-d)} de más se recuperan en la declaración.`); },
    claves: [/recalculo|renta.*(junio|diciembre)/], desdeTexto: h => ({ m: h.montos[0], r: h.montos[1], q: /junio/.test(h.texto) ? 'junio' : 'diciembre' })
  });

  T({
    id: 'servicios-profesionales', prioridad: 12, titulo: 'Retención del 10% por servicios', tituloCorto: 'Servicios profesionales', corto: 'Cuánto te depositan si facturas.',
    desc: 'Calcula cuánto recibes por un trabajo sin contrato laboral, con la retención de renta y el IVA.',
    fuentes: [F.ret, F.iva], ayuda: 'Cuando una empresa te paga por un servicio sin relación laboral te retiene 10% de renta, sin contar el IVA. Esa retención es un adelanto: en abril la restas de tu impuesto. Si estás inscrito en IVA, además sumas 13% que después le pagas a Hacienda.',
    campos: [din('m', 'Precio del servicio, sin IVA', 500), siNo('i', '¿Cobras IVA?', 'no')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const r = v.m * 0.1, i = v.i === 'si' ? v.m * 0.13 : 0; return salida('Te pagan', v.m - r + i, [['Precio', v.m], i && ['IVA que cobras y luego pagas', i], ['Retención de renta', -r], ['Es tuyo por ahora', v.m - r]], `Recibes <strong>${$f(v.m - r + i)}</strong>. Pide la constancia de retención.`); },
    claves: [/servicios? profesional|honorario|retencion.*(10|servicio)/], desdeTexto: conM
  });

  T({
    id: 'cobrar-neto-por-servicio', prioridad: 18, titulo: 'Cuánto cobrar para recibir lo que quieres', tituloCorto: 'Precio con retención', corto: 'Para que el 10% no salga de tu bolsillo.',
    desc: 'Calcula el precio de tu servicio para que, después de la retención del 10%, te quede lo que buscas.',
    fuentes: [F.ret, F.iva], ayuda: 'Se divide lo que quieres recibir entre 0.90. No es lo mismo que sumar 10%: con 500 dólares, sumando 10% te quedarían 495.',
    campos: [din('m', 'Quieres recibir', 500)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const b = v.m / 0.9; return salida('Cobra', b, [['Retención del 10%', b - v.m], ['Con IVA', b * 1.13]], `Tu precio tiene que ser <strong>${$f(b)}</strong>, más IVA si estás inscrito.`); },
    claves: [/cobrar.*(recibir|neto|libre)/], desdeTexto: conM
  });

  T({
    id: 'independiente-renta', prioridad: 15, titulo: 'Renta si trabajas por tu cuenta', tituloCorto: 'Renta de independientes', corto: 'Con gastos y retenciones del 10%.',
    desc: 'Calcula la renta del año si das servicios o vendes por tu cuenta, con tus gastos y lo que ya te retuvieron.',
    fuentes: [F.rentaAnual, F.ret, F.deducciones], ayuda: 'Se restan los gastos necesarios para trabajar, con comprobante, y se aplica la tabla anual. Lo que te retuvieron, 10% de cada servicio, se descuenta del impuesto. No suma la cotización voluntaria a la AFP.',
    campos: [din('m', 'Ingresos del año, sin IVA', 14000), din('g', 'Gastos del trabajo', 3000), din('d', 'Médicos y colegiaturas (hasta 1,600)', 0), din('r', 'Retenciones y pago a cuenta', 1200)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ingresos.'); const b = pos(v.m - pos(v.g) - Math.min(1600, pos(v.d))), x = renta(b, 'anual'), z = x.x - pos(v.r); return salida(z >= 0 ? 'Te falta pagar' : 'Te devuelven', Math.abs(z), [['Base del impuesto', b], ['Impuesto del año', x.x], ['Ya adelantaste', pos(v.r)], ['Impuesto sobre lo que ganas', x.x / v.m * 100, 'pct']], z >= 0 ? `En abril pagarías <strong>${$f(z)}</strong>.` : `Hacienda te devolvería <strong>${$f(-z)}</strong>.`); },
    claves: [/(independiente|por mi cuenta|freelance).*(renta|impuesto)|renta.*independiente/], desdeTexto: h => ({ m: h.montos[0], g: h.montos[1] })
  });

  T({
    id: 'renta-empresas', prioridad: 16, titulo: 'Impuesto sobre la renta de una empresa', tituloCorto: 'Renta de empresas', corto: '25% o 30% de la ganancia.',
    desc: 'Calcula la renta anual de una sociedad y el impuesto extra si reparte la ganancia entre los socios.',
    fuentes: [F.deloitte, F.pagoCuenta], ayuda: 'Las sociedades pagan 30% de la ganancia. Si los ingresos gravados del año no pasan de 150,000 dólares, es 25%. Lo que ya pagaste con el pago a cuenta de 1.75% se resta. Al repartir utilidades se retiene 5% a los socios.',
    campos: [din('a', 'Ingresos del año', 120000), din('g', 'Costos y gastos deducibles', 95000), pct('d', 'Parte que se reparte a los socios', 50)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe los ingresos.'); const u = pos(v.a - pos(v.g)), t = v.a <= 150000 ? 25 : 30, x = u * t / 100, pc = v.a * 0.0175, dv = (u - x) * pos(v.d) / 100 * 0.05; return salida('Impuesto del año', x, [['Ganancia', u], ['Tasa', t, 'pct'], ['Pago a cuenta del año', pc], [x >= pc ? 'Falta pagar en abril' : 'Queda a favor', Math.abs(x - pc)], ['Retención por dividendos (5%)', dv], ['Ganancia que queda', u - x - dv]], `La empresa paga <strong>${$f(x)}</strong> de renta.`); },
    claves: [/renta.*(empresa|sociedad)|dividendo|utilidades/], desdeTexto: h => ({ a: h.montos[0], g: h.montos[1] })
  });

  T({
    id: 'retencion-iva', prioridad: 19, titulo: 'Retención, percepción y anticipo de IVA', tituloCorto: 'Retención de IVA', corto: '1% y 2% que descuentas después.',
    desc: 'Calcula la retención o percepción del 1% de IVA y el anticipo del 2% por cobrar con tarjeta.',
    fuentes: [F.ret], ayuda: 'Un gran contribuyente que te compra desde 100 dólares te retiene 1%. Si te vende, te cobra 1% de percepción. Al cobrar con tarjeta te descuentan 2% como anticipo. Se calculan sin IVA y los restas en tu declaración del mes.',
    campos: [din('m', 'Monto sin IVA', 1000), op('q', 'Situación', 'r', [['r', 'Le vendes a un gran contribuyente'], ['p', 'Le compras a un gran contribuyente'], ['t', 'Te pagan con tarjeta']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const t = v.q === 't' ? 2 : v.m < 100 ? 0 : 1, x = v.m * t / 100, i = v.m * 0.13; return salida(v.q === 'p' ? 'Te cobran de más' : 'Te descuentan', x, [['Porcentaje', t, 'pct'], ['IVA de la operación', i], [v.q === 'p' ? 'Pagas en total' : 'Recibes', v.m + i + (v.q === 'p' ? x : -x)]], t ? `Son <strong>${$f(x)}</strong> que después restas del IVA del mes.` : 'Por menos de 100 dólares no se aplica.'); },
    claves: [/percepcion|retencion.*iva|anticipo/], desdeTexto: conM
  });

  T({
    id: 'ganancia-de-capital', prioridad: 16, titulo: 'Impuesto al vender una casa o terreno', tituloCorto: 'Ganancia de capital', corto: '10% de lo que ganas.',
    desc: 'Calcula la renta que pagas por la ganancia al vender un inmueble y cuánto te queda.',
    fuentes: [F.ganancia], ayuda: `La ganancia es el precio de venta menos lo que te costó, las mejoras y los gastos de la venta. Se paga 10% si lo tuviste más de 12 meses. Si lo vendes antes, la ganancia se suma a tu renta normal del año. La venta de una vivienda propia puede quedar exenta si no eres comerciante de casas y no pasa de 723 salarios mínimos (${$f(723 * D.sm.comercio[1])}): confírmalo con un contador.`,
    campos: [din('p', 'Precio de venta', 60000), din('c', 'Lo que te costó, con mejoras', 45000), din('g', 'Gastos de la venta', 2000), num('k', 'Meses que lo tuviste', 60, 'meses')],
    calcular(v) { if (!(v.p > 0 && v.c > 0)) return error('Completa los precios.'); const u = v.p - v.c - pos(v.g), l = v.k > 12; if (u <= 0) return salida('Impuesto', 0, [['Pérdida', -u]], 'No hubo ganancia, así que no hay impuesto.'); const x = l ? u * 0.1 : renta(u, 'anual').x; return salida('Impuesto', x, [['Ganancia', u], ['Tasa', l ? '10%' : 'Tabla anual de renta', 'texto'], ['Te queda de la venta', v.p - pos(v.g) - x]], l ? `Pagas <strong>${$f(x)}</strong> sobre la ganancia.` : `Por venderlo antes del año paga renta común: por lo menos <strong>${$f(x)}</strong>, y más si tienes otros ingresos.`); },
    claves: [/ganancia de capital|vend.*(casa|terreno|inmueble)/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'impuesto-transferencia', prioridad: 15, titulo: 'Impuesto por comprar un inmueble', tituloCorto: 'Transferencia de inmuebles', corto: '3% de lo que pasa de $28,571.43.',
    desc: 'Calcula el impuesto a la transferencia de bienes raíces que paga quien compra una casa o un terreno.',
    fuentes: [F.casa, F.iva], ayuda: `Lo paga quien compra. Los primeros ${$f(D.bienesRaices)} no pagan y sobre el resto se aplica 3%. Hacienda puede revisar el precio si le parece bajo. En herencias y donaciones a familiares hay reglas propias.`,
    campos: [din('m', 'Precio del inmueble', 60000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const b = pos(v.m - D.bienesRaices), x = b * 0.03; return salida('Impuesto', x, [['Parte sin impuesto', Math.min(v.m, D.bienesRaices)], ['Parte que paga', b], ['Sobre el precio total', x / v.m * 100, 'pct']], x ? `Pagas <strong>${$f(x)}</strong> antes de inscribir la escritura.` : 'Por ese precio no se paga.'); },
    claves: [/transferencia.*(bien|inmueble)|bienes raices|alcabala/], desdeTexto: conM
  });

  const MATR = { t: ['Carro 4x2', 4], c: ['Camioneta 4x4', 6], p: ['Pickup o carga', 1], m: ['Moto de hasta 250 cc', 1], g: ['Moto de más de 250 cc', 8], b: ['Bus o microbús', 1], e: ['Eléctrico', 0] };
  T({
    id: 'primera-matricula', prioridad: 16, titulo: 'Impuesto de primera matrícula', tituloCorto: 'Primera matrícula', corto: 'De 0% a 8% según el vehículo.',
    desc: 'Calcula el impuesto por matricular por primera vez un carro, una moto o un pickup en El Salvador.',
    fuentes: [F.primera], ayuda: 'Se paga una sola vez, cuando el vehículo se matricula por primera vez en el país, sea nuevo o usado importado. Se calcula sobre el valor sin IVA. Los eléctricos no pagan. Aparte van los trámites de placas y tarjeta.',
    campos: [din('m', 'Valor del vehículo, sin IVA', 12000), op('q', 'Tipo', 't', Object.entries(MATR).map(([k, x]) => [k, x[0]]))],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const t = MATR[v.q][1], x = v.m * t / 100; return salida('Impuesto', x, [['Porcentaje', t, 'pct'], ['Valor con el impuesto', v.m + x]], t ? `Por primera matrícula pagas <strong>${$f(x)}</strong>.` : 'Los vehículos eléctricos pagan 0%.'); },
    claves: [/primera matricula|matricular/], desdeTexto: h => ({ m: primero(h), q: /moto/.test(h.texto) ? 'm' : /pickup/.test(h.texto) ? 'p' : /4x4/.test(h.texto) ? 'c' : undefined })
  });

  T({
    id: 'compras-por-internet', prioridad: 13, titulo: 'Impuestos de un paquete del exterior', tituloCorto: 'Compras por internet', corto: 'Hasta $300 solo pagas el IVA.',
    desc: 'Calcula cuánto pagas de IVA y cuánto te cuesta en total una compra en Amazon, Temu o Shein.',
    fuentes: [F.aduana], ayuda: 'Las compras de hasta 300 dólares no pagan aranceles: solo 13% de IVA. Si la factura no muestra el envío y el seguro, Aduana suma 10% y 1.5% del valor. Por encima de 300 dólares se agregan aranceles que dependen del producto: escríbelos si los sabes. El casillero o courier cobra aparte.',
    campos: [din('m', 'Valor de la compra', 80), din('e', 'Envío y seguro (vacío: lo estima Aduana)', ''), pct('a', 'Arancel, si pasa de $300', 0), din('c', 'Cobro del courier', 8)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const real = v.e > 0, e = real ? v.e : v.m * 0.115, b = v.m + e, a = v.m > 300 ? b * pos(v.a) / 100 : 0, i = (b + a) * 0.13, t = v.m + (real ? e : 0) + a + i + pos(v.c); return salida('Pagas al recibirlo', a + i + pos(v.c), [['Valor para Aduana', b], a && ['Arancel', a], ['IVA', i], ['Courier', pos(v.c)], ['Costo total de la compra', t]], [`La compra de ${$f(v.m)} te termina costando <strong>${$f(t)}</strong>.`, v.m > 300 && !v.a ? 'Pasa de 300 dólares: falta sumar el arancel del producto.' : '']); },
    claves: [/amazon|temu|shein|paquete|compra.*(internet|linea|exterior)|aduana/], desdeTexto: conM
  });
})();
