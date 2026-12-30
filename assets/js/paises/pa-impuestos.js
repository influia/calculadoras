/* Panamá: impuestos de personas y empresas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, porTabla, renta, rentaEmpleado, parse, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const conM = h => ({ m: primero(h) });
  const TASAS = [['7', '7%, general'], ['10', '10%, hoteles y alcohol'], ['15', '15%, tabaco'], ['0', 'Exento']];

  I({
    id: 'itbms', prioridad: 9, titulo: 'Calculadora de ITBMS', tituloCorto: 'ITBMS', corto: 'Sumar o sacar el 7% de un precio.',
    desc: 'Suma o quita el ITBMS de un precio en Panamá, con la tasa de 7%, 10% o 15%.',
    fuentes: [F.itbms], ayuda: 'El ITBMS general es de 7%. Es 10% en hospedaje y bebidas alcohólicas y 15% en tabaco. Están exentos muchos alimentos, las medicinas y los alquileres de vivienda, entre otros. Para sacar el impuesto de un precio que ya lo incluye se divide entre 1.07: restar 7% da mal.',
    campos: [din('m', 'Monto', 100), op('q', 'El monto', 's', [['s', 'No incluye ITBMS'], ['c', 'Ya incluye ITBMS']]), op('t', 'Tasa', '7', TASAS)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const k = +v.t / 100, b = v.q === 's' ? v.m : v.m / (1 + k), i = b * k; return salida(v.q === 's' ? 'Total con ITBMS' : 'Precio sin ITBMS', v.q === 's' ? b + i : b, [['ITBMS', i], ['Precio sin ITBMS', b], ['Total', b + i]], `De ITBMS son <strong>${$f(i)}</strong>.`); },
    claves: [/itbms|impuesto.*(venta|compra)|\b7%/], desdeTexto: h => ({ m: primero(h), q: /inclu|sacar|quitar|desglos/.test(h.texto) ? 'c' : undefined })
  });

  I({
    id: 'itbms-del-mes', prioridad: 12, titulo: 'ITBMS a pagar en el mes', tituloCorto: 'ITBMS del mes', corto: 'Lo que cobraste menos lo que pagaste.',
    desc: 'Calcula cuánto ITBMS le toca pagar a tu negocio este mes, restando el de tus compras y las retenciones.',
    fuentes: [F.itbms, F.retencion], ayuda: 'Se paga la diferencia entre el ITBMS que cobraste (débito) y el que pagaste en compras del negocio (crédito), menos lo que te retuvieron. Se declara el mes siguiente. Hay que cobrar ITBMS si vendes más de B/. 3,000 por mes o B/. 36,000 por año.',
    campos: [din('a', 'Ventas del mes, sin ITBMS', 6000), din('b', 'Compras con ITBMS, sin el impuesto', 2500), din('r', 'ITBMS que te retuvieron', 0), din('s', 'Saldo a favor anterior', 0)],
    calcular(v) { const d = pos(v.a) * 0.07, c = pos(v.b) * 0.07, t = d - c - pos(v.r) - pos(v.s); return salida(t >= 0 ? 'Pagas' : 'Saldo a favor', Math.abs(t), [['ITBMS de tus ventas', d], ['ITBMS de tus compras', 0 - c], pos(v.r) && ['Retenciones', 0 - v.r], pos(v.s) && ['Saldo anterior', 0 - v.s]], [t >= 0 ? `Te toca pagar <strong>${$f(t)}</strong>.` : `Te quedan <strong>${$f(-t)}</strong> a favor para el mes próximo.`, v.a * 12 < 36000 ? 'Con esas ventas quizás no estés obligado a cobrar ITBMS.' : '']); },
    claves: [/itbms.*(mes|pagar|declar)|credito fiscal/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  I({
    id: 'retencion-itbms', prioridad: 16, titulo: 'Retención de ITBMS en tu factura', tituloCorto: 'Retención de ITBMS', corto: 'Cuando tu cliente retiene la mitad.',
    desc: 'Calcula cuánto te depositan si tu cliente es agente de retención y te retiene 50% del ITBMS.',
    fuentes: [F.retencion], ayuda: 'Las empresas que la DGI nombra agentes de retención, por sus compras grandes, retienen 50% del ITBMS de tu factura y lo pagan por ti. Con el certificado lo restas en tu declaración del mes. Otros casos, como el Estado, pueden tener otro porcentaje: cámbialo.',
    campos: [din('m', 'Factura sin ITBMS', 1000), pct('p', 'Parte del ITBMS que retienen', 50)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la factura.'); const i = v.m * 0.07, r = i * Math.min(100, pos(v.p)) / 100; return salida('Te depositan', v.m + i - r, [['Factura', v.m], ['ITBMS', i], ['Retenido', 0 - r], ['Te queda por pagar a la DGI', i - r]], `Cobras <strong>${$f(v.m + i - r)}</strong>. Pide el certificado de los ${$f(r)} retenidos.`); },
    claves: [/retencion.*itbms|itbms.*retenc|agente de retencion/], desdeTexto: conM
  });

  I({
    id: 'impuesto-renta', prioridad: 10, titulo: 'Calculadora de impuesto sobre la renta', tituloCorto: 'Impuesto sobre la renta', corto: 'Lo que pagas en el año y si te devuelven.',
    desc: 'Calcula el impuesto sobre la renta de una persona en Panamá y mira si te toca pagar o si tienes saldo a favor.',
    fuentes: [F.planilla, F.deloitte], ayuda: 'Hasta B/. 11,000 al año no se paga. De ahí a B/. 50,000 es 15% del excedente. Desde B/. 50,000 son B/. 5,850 más 25% de lo que pasa. La renta de 2026 se declara hasta el 15 de marzo de 2027. Si tienes un solo empleo en planilla y nada que deducir, no hace falta declarar.',
    campos: [din('m', 'Ingresos del año, con el décimo', 26000), din('d', 'Deducciones personales', 1500), din('r', 'Lo que ya te retuvieron', 2250)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ingresos.'); const b = pos(v.m - pos(v.d)), c = renta(b), s = c.x - pos(v.r); return salida('Impuesto del año', c.x, [['Renta gravable', b], ['Tasa sobre el último balboa', c.p, 'pct'], ['Porcentaje real', c.x / v.m * 100, 'pct'], s >= 0 ? ['Te falta pagar', s] : ['Saldo a tu favor', -s]], [c.x ? `El impuesto es de <strong>${$f(c.x)}</strong>.` : 'Con esos ingresos <strong>no pagas</strong>.', s < -0.01 ? `Te retuvieron ${$f(-s)} de más: decláralo para recuperarlos.` : '']); },
    claves: [/renta|\bisr\b/], desdeTexto: conM
  });

  I({
    id: 'deducciones-renta', prioridad: 13, titulo: 'Cuánto te devuelve la DGI por tus deducciones', tituloCorto: 'Deducciones de renta', corto: 'Hipoteca, colegio, médicos y más.',
    desc: 'Suma tus gastos deducibles y mira cuánto baja tu impuesto sobre la renta o cuánto te devuelven al declarar.',
    fuentes: [F.deloitte, F.planilla], ayuda: 'Una persona puede restar B/. 800 si declara junto con su cónyuge, los intereses de la hipoteca de su vivienda principal hasta B/. 15,000, los gastos escolares hasta B/. 3,600 por estudiante, los gastos médicos en Panamá que no pagó un seguro, los aportes a una jubilación privada hasta 10% del ingreso y B/. 15,000, y donaciones a entidades autorizadas. Guarda las facturas fiscales a tu nombre.',
    campos: [din('s', 'Salario por mes', 2000), siNo('c', '¿Declaras junto con tu cónyuge?'), din('h', 'Intereses de la hipoteca en el año', 3500), num('k', 'Estudiantes a tu cargo', 1), din('e', 'Gastos escolares por estudiante', 1800), din('m', 'Gastos médicos sin seguro', 400), din('j', 'Aportes a jubilación privada', 0)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); const a = v.s * 13, h = Math.min(15000, pos(v.h)), e = Math.min(3600, pos(v.e)) * entero(v.k), j = Math.min(15000, a * 0.1, pos(v.j)), d = (v.c === 'si' ? 800 : 0) + h + e + pos(v.m) + j, x = renta(a).x, y = renta(a - d).x; return salida('Te ahorras o te devuelven', x - y, [['Total de deducciones', d], ['Impuesto sin deducciones', x], ['Impuesto con deducciones', y], ['Hipoteca que cuenta', h], e && ['Educación que cuenta', e]], x ? `Declarando recuperas cerca de <strong>${$f(x - y)}</strong>.` : 'Con ese salario no pagas renta, así que no hay nada que devolver.'); },
    claves: [/deduccion|deducir|devolu.*(renta|dgi)|credito.*renta/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'renta-independiente', prioridad: 11, titulo: 'Impuesto sobre la renta por tu cuenta', tituloCorto: 'Renta de independientes', corto: 'Servicios profesionales y negocios chicos.',
    desc: 'Calcula cuánto pagas de renta si trabajas por tu cuenta, con tus gastos, y cuánto apartar cada mes.',
    fuentes: [F.planilla, F.deloitte], ayuda: 'La renta se calcula sobre lo que ganas menos los gastos de tu actividad con factura fiscal. Después del primer año, la DGI cobra el impuesto del año en curso por adelantado, con una declaración estimada en partidas. Aparta el dinero cada mes.',
    campos: [din('m', 'Ingresos por mes', 2200), din('g', 'Gastos de tu actividad por mes', 400), din('d', 'Deducciones personales del año', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ingresos.'); const u = pos(v.m - pos(v.g)) * 12, c = renta(u - pos(v.d)), k = u * D.independiente / 100; return salida('Impuesto del año', c.x, [['Ganancia del año', u], ['Aparta por mes', c.x / 12], ['Te queda por mes', (u - c.x) / 12], ['Cuota de pensión de la CSS por año', k]], `Aparta <strong>${$f(c.x / 12)}</strong> por mes para la renta.`); },
    claves: [/(independiente|servicios profesionales|por mi cuenta).*(renta|impuesto)|renta.*independiente/], desdeTexto: h => ({ m: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'renta-pyme', cat: 'negocios', prioridad: 11, titulo: 'Impuesto sobre la renta de una mipyme', tituloCorto: 'Renta de mipymes', corto: 'Tarifa especial hasta B/. 500,000.',
    desc: 'Compara lo que paga una micro, pequeña o mediana empresa con la tarifa especial y con la tarifa general.',
    fuentes: [F.pyme, F.deloitte], ayuda: 'El régimen especial es para mipymes inscritas en la AMPYME con ingresos de hasta B/. 500,000 por año. La tasa sube con la ganancia: para sociedades va de 7.5% a 22.5% y para personas empieza en cero hasta B/. 11,000. Aquí se aplica la tasa de cada tramo solo a la parte de la ganancia que cae en él. Una sociedad común paga 25%.',
    campos: [op('q', 'El negocio es', 'pymeNatural', [['pymeNatural', 'Persona natural'], ['pymeJuridica', 'Sociedad']]), din('m', 'Ingresos del año', 150000), din('g', 'Costos y gastos del año', 110000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe los ingresos.'); const u = pos(v.m - pos(v.g)); if (v.m > 500000) return error('Con más de B/. 500,000 de ingresos no entra en el régimen especial.'); let a = 0, x = 0; for (const [h, p] of D[v.q]) { x += pos(Math.min(u, h) - a) * p / 100; a = h; } const y = v.q === 'pymeJuridica' ? u * 0.25 : renta(u).x; return salida('Pagas con la tarifa especial', x, [['Ganancia del año', u], ['Con la tarifa general', y], ['Ahorras', y - x], ['Porcentaje de la ganancia', u ? x / u * 100 : 0, 'pct']], `La tarifa especial te ahorra <strong>${$f(y - x)}</strong>.`); },
    claves: [/mipyme|pyme|ampyme/], desdeTexto: h => ({ m: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'renta-empresa', cat: 'negocios', prioridad: 15, titulo: 'Impuesto sobre la renta de una sociedad', tituloCorto: 'Renta de sociedades', corto: '25% de la ganancia o CAIR.',
    desc: 'Calcula el impuesto sobre la renta de una sociedad en Panamá, con el cálculo alterno (CAIR) si factura más de B/. 1,500,000.',
    fuentes: [F.deloitte, F.kpmg], ayuda: 'Una sociedad paga 25% de su ganancia. Si sus ingresos gravables pasan de B/. 1,500,000, también se calcula el CAIR: 25% de 4.67% de esos ingresos. Se paga el que sea mayor. Se le puede pedir a la DGI no aplicar el CAIR si hay pérdida o la tasa real pasa de 25%.',
    campos: [din('m', 'Ingresos gravables del año', 2000000), din('g', 'Costos y gastos deducibles', 1850000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe los ingresos.'); const u = pos(v.m - pos(v.g)), a = u * 0.25, b = v.m > 1500000 ? v.m * 0.0467 * 0.25 : 0; return salida('Impuesto', Math.max(a, b), [['Ganancia', u], ['25% de la ganancia', a], ['CAIR', b ? $f(b) : 'No aplica', 'texto'], ['Queda después del impuesto', v.m - pos(v.g) - Math.max(a, b)]], b > a ? 'Pagas el <strong>CAIR</strong>, porque es mayor.' : 'Pagas por la <strong>ganancia</strong>.'); },
    claves: [/\bcair\b|(sociedad|empresa).*(renta|impuesto)|impuesto.*empresa/], desdeTexto: h => ({ m: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'dividendos', cat: 'negocios', prioridad: 17, titulo: 'Impuesto de dividendos en Panamá', tituloCorto: 'Impuesto de dividendos', corto: '10%, 5% o 20% según el caso.',
    desc: 'Calcula cuánto se retiene cuando tu sociedad reparte ganancias y cuánto te llega.',
    fuentes: [F.deloitte], ayuda: 'La sociedad retiene 10% de los dividendos que salen de ganancias panameñas y 5% si vienen del exterior, de exportación o de ciertas exentas. En las acciones al portador es 20%. Si no reparte, igual hay un adelanto llamado impuesto complementario.',
    campos: [din('m', 'Ganancia después de impuestos a repartir', 20000), op('t', 'Origen', '10', [['10', 'De Panamá (10%)'], ['5', 'Del exterior o exportación (5%)'], ['20', 'Acciones al portador (20%)']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const x = v.m * v.t / 100; return salida('Recibes', v.m - x, [['Impuesto de dividendos', x]], `Te llegan <strong>${$f(v.m - x)}</strong>.`); },
    claves: [/dividendo/], desdeTexto: conM
  });

  I({
    id: 'tasa-unica', cat: 'negocios', prioridad: 14, titulo: 'Tasa única de una sociedad: monto y atraso', tituloCorto: 'Tasa única', corto: 'B/. 300 por año, y el recargo.',
    desc: 'Calcula cuánto debe tu sociedad o fundación de tasa única, con el recargo por cada año de atraso, y cuándo vence.',
    fuentes: [F.unica], ayuda: 'Una sociedad paga B/. 300 por año y una fundación de interés privado B/. 400. Vence el 15 de julio si se inscribió entre enero y junio, y el 15 de enero si fue entre julio y diciembre. El recargo es de B/. 50 por cada año o fracción de atraso. Con tres años de atraso la DGI puede suspender la sociedad.',
    campos: [op('q', 'Es una', '300', [['300', 'Sociedad'], ['400', 'Fundación de interés privado']]), op('m', 'Se inscribió entre', '7', [['7', 'Enero y junio'], ['1', 'Julio y diciembre']]), num('a', 'Años atrasados', 0, 'años')],
    calcular(v) { const a = entero(v.a), q = +v.q, r = a * 50, h = new Date(); h.setHours(0, 0, 0, 0); let f = new Date(h.getFullYear(), v.m - 1, 15); if (f < h) f = new Date(h.getFullYear() + 1, v.m - 1, 15); return salida(a ? 'Debes' : 'Pagas este año', a ? a * q + r : q, [a && ['Años atrasados', a * q], a && ['Recargos', r], ['Próximo vencimiento', fecha(f), 'texto']], [a ? `Son <strong>${$f(a * q + r)}</strong> para ponerte al día, sin contar la multa por reactivarla.` : `Paga <strong>${$f(q)}</strong> hasta el ${fecha(f)}.`, a >= 3 ? 'Con tres años de atraso la pueden suspender en el Registro Público.' : '']); },
    claves: [/tasa unica|sociedad anonima/], desdeTexto: h => ({ a: h.anios })
  });

  I({
    id: 'aviso-de-operacion', cat: 'negocios', prioridad: 13, titulo: 'Impuesto de aviso de operación', tituloCorto: 'Aviso de operación', corto: '2% del capital, de B/. 100 a 60,000.',
    desc: 'Calcula el impuesto anual de aviso de operación de un negocio en Panamá según su capital.',
    fuentes: [F.kpmg, F.deloitte], ayuda: 'Es 2% del capital del negocio (lo que tiene menos lo que debe), con un mínimo de B/. 100 y un máximo de B/. 60,000 por año. En una zona libre es 0.5%, hasta B/. 50,000. Se declara junto con la renta. Los negocios con capital pequeño pueden estar exentos: pregunta en la DGI. El municipio cobra aparte sus propios impuestos.',
    campos: [din('m', 'Capital del negocio', 30000), op('z', '¿Está en una zona libre?', 'no', [['no', 'No'], ['si', 'Sí']])],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe el capital.'); const z = v.z === 'si', x = Math.min(z ? 50000 : 60000, Math.max(100, v.m * (z ? 0.005 : 0.02))); return salida('Impuesto del año', x, [['Por mes', x / 12], ['Capital', v.m]], `Pagas <strong>${$f(x)}</strong> por año.`); },
    claves: [/aviso de operacion|licencia comercial|abrir.*negocio/], desdeTexto: conM
  });

  /* ---------- Vivienda ---------- */
  I({
    id: 'impuesto-inmueble', prioridad: 11, titulo: 'Calculadora de impuesto de inmueble', tituloCorto: 'Impuesto de inmueble', corto: 'Vivienda principal o segunda propiedad.',
    desc: 'Calcula el impuesto anual de inmueble de tu casa, apartamento o terreno, con la exención de vivienda principal y el descuento por pagar antes.',
    fuentes: [F.inmueble, F.kpmg], ayuda: 'La vivienda principal o patrimonio familiar tributario no paga por los primeros B/. 120,000 de valor; de ahí a B/. 700,000 paga 0.5% y después 0.7%. Las demás propiedades no pagan por los primeros B/. 30,000; después van 0.6% hasta B/. 250,000, 0.8% hasta B/. 500,000 y 1% desde ahí. Se usa el valor catastral, no el de mercado. Pagando todo el año antes del 30 de abril hay 10% de descuento. Para la tarifa baja hay que inscribir la vivienda como principal en la DGI.',
    campos: [din('m', 'Valor catastral', 180000), op('q', 'La propiedad es', 'principal', [['principal', 'Tu vivienda principal, ya inscrita'], ['inmueble', 'Otra propiedad, local o terreno']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const x = porTabla(v.m, D[v.q]).x, o = porTabla(v.m, D[v.q === 'principal' ? 'inmueble' : 'principal']).x; return salida('Impuesto del año', x, [['Cada una de las tres partidas', x / 3], ['Pagando todo antes del 30 de abril', x * 0.9], [v.q === 'principal' ? 'Si no la inscribes como principal' : 'Si fuera tu vivienda principal', o]], x ? `Pagas <strong>${$f(x)}</strong> por año. Las partidas vencen el 30 de abril, el 31 de agosto y el 31 de diciembre.` : 'Con ese valor <strong>no pagas</strong> impuesto de inmueble.'); },
    claves: [/inmueble|predial|catastr|impuesto.*(casa|apartamento|terreno|finca)/], desdeTexto: conM
  });

  /* Ley 546 de 2026: primera venta de vivienda nueva de hasta 200.000. La tasa del tramo va sobre lo que pasa de 120.000 */
  const nueva = p => p <= 120000 ? 0 : (p - 120000) * (p <= 130000 ? 0.5 : p <= 150000 ? 1 : p <= 170000 ? 1.4 : p <= 190000 ? 1.6 : 1.8) / 100;
  I({
    id: 'impuesto-transferencia', prioridad: 14, titulo: 'Impuesto de transferencia de inmueble (ITBI)', tituloCorto: 'Impuesto de transferencia', corto: '2%, o mucho menos si es vivienda nueva.',
    desc: 'Calcula el impuesto de transferencia al vender una propiedad y la rebaja de la Ley 546 para viviendas nuevas.',
    fuentes: [F.ley546, F.kpmg], ayuda: 'Al vender un inmueble se paga 2% del valor, y lo paga quien vende. La Ley 546, del 31 de agosto de 2026, rebaja la primera venta de una vivienda nueva de hasta B/. 200,000: los primeros B/. 120,000 no pagan, y sobre lo que pasa se paga de 0.5% a 1.8% según el precio.',
    campos: [din('m', 'Precio de venta', 145000), op('q', 'La propiedad es', 'n', [['n', 'Vivienda nueva, primera venta'], ['u', 'Usada, local o terreno']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const c = v.m * 0.02, x = v.q === 'n' && v.m <= 200000 ? nueva(v.m) : c; return salida('Impuesto de transferencia', x, [['Con la tarifa común de 2%', c], ['Te ahorras', c - x]], v.q === 'n' && v.m > 200000 ? 'La rebaja es solo para viviendas nuevas de hasta B/. 200,000.' : x ? `Se pagan <strong>${$f(x)}</strong>.` : 'La venta <strong>no paga</strong> este impuesto.'); },
    claves: [/transferencia.*(inmueble|bienes)|\bitbi\b|vivienda nueva/], desdeTexto: conM
  });

  I({
    id: 'vender-propiedad', prioridad: 15, titulo: 'Impuestos por vender una propiedad', tituloCorto: 'Vender una propiedad', corto: 'Transferencia, ganancia y lo que te queda.',
    desc: 'Calcula cuánto te queda al vender una casa o un terreno después de los impuestos, la comisión y tu hipoteca.',
    fuentes: [F.kpmg, F.deloitte], ayuda: 'Quien vende adelanta 2% de transferencia y 3% de ganancia de capital sobre el precio. El impuesto de la ganancia es 10% de lo que de verdad ganaste: si el 3% fue más, puedes pedir la diferencia a la DGI. La comisión del corredor es la que acuerdes, más ITBMS: 5% es un ejemplo.',
    campos: [din('m', 'Precio de venta', 180000), din('c', 'Lo que te costó, con mejoras', 130000), pct('k', 'Comisión del corredor', 5), din('d', 'Hipoteca que falta pagar', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const t = v.m * 0.02, a = v.m * 0.03, g = pos(v.m - pos(v.c) - t) * 0.1, k = v.m * pos(v.k) / 100 * 1.07, x = Math.min(a, g), q = v.m - t - x - k - pos(v.d); return salida('Te queda', q, [['Transferencia (2%)', 0 - t], ['Ganancia de capital', 0 - x], ['Comisión con ITBMS', 0 - k], pos(v.d) && ['Hipoteca', 0 - v.d], a > g && ['Puedes pedir que te devuelvan', a - g], ['Adelanto que pagas al vender (3%)', a]], `De ${$f(v.m)} te quedan <strong>${$f(q)}</strong>${a > g ? ', cuando recuperes lo que adelantaste de más' : ''}.`); },
    claves: [/vend.*(casa|propiedad|apartamento|terreno|finca)|ganancia de capital/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'timbres', prioridad: 19, titulo: 'Timbres fiscales de un contrato o préstamo', tituloCorto: 'Timbres fiscales', corto: 'Diez centésimos por cada B/. 100.',
    desc: 'Calcula cuánto cuestan los timbres fiscales de un contrato o un préstamo en Panamá.',
    fuentes: [F.feci], ayuda: 'Los documentos que llevan timbre pagan B/. 0.10 por cada B/. 100 o fracción. En los préstamos el banco lo suma a los gastos. Los contratos por ventas que ya pagan ITBMS suelen quedar fuera: pregunta en la DGI.',
    campos: [din('m', 'Monto del contrato', 10000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const x = Math.ceil(v.m / 100) * 0.1; return salida('Timbres', x, [['Del monto', x / v.m * 100, 'pct']], `Son <strong>${$f(x)}</strong> de timbres.`); },
    claves: [/timbre/], desdeTexto: conM
  });
})();
