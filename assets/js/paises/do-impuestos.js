/* República Dominicana: impuestos y trámites de la DGII */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, isr, tss, neto, parse, dias, mas, fecha, habil, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const conM = h => ({ m: primero(h) });
  const F_RST = { t: 'DGII: Régimen Simplificado de Tributación', url: 'https://dgii.gov.do/contribuyentesRegistrados/regimenesEspeciales/RST' };
  const TRAMOS = 'En 2027 no se paga hasta 480,000 pesos al año. Sigue con 15% hasta 685,000, 20% hasta 910,000, 25% hasta 4,800,000 y 27% de ahí en adelante. Cada porcentaje se aplica solo a la parte que cae en ese tramo.';

  I({
    id: 'isr-empleado', prioridad: 1, titulo: 'Impuesto sobre la renta de tu sueldo', tituloCorto: 'ISR del sueldo', corto: 'Con la tabla de 2027.',
    desc: 'Calcula cuánto te descuentan de impuesto sobre la renta por mes y por año con la tabla que rige en 2027.',
    fuentes: [F.isr, F.ley30], ayuda: `Primero se restan la AFP y el seguro de salud. ${TRAMOS}`,
    campos: [din('s', 'Sueldo por mes', 65000), din('o', 'Otros ingresos gravados en el año', 0, 'Horas extras, bonificación, comisiones que no estén en el sueldo.')],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const b = (v.s - tss(v.s).x) * 12 + pos(v.o), r = isr(b), a = isr(b, 2026); return salida('Impuesto por mes', r.x / 12, [['Impuesto por año', r.x], ['Ingreso gravado del año', b], ['Tu tramo más alto', r.p, 'pct'], ['Parte del sueldo que se va', r.x / (v.s * 12 + pos(v.o)) * 100, 'pct'], ['Con la tabla de 2026 era, por mes', a.x / 12]], r.x ? `Te retienen <strong>${$f(r.x / 12)}</strong> por mes. El ${n(r.p)}% es solo para la parte que pasa el último límite.` : 'No pagas impuesto: tu ingreso está dentro de los 480,000 pesos exentos.'); },
    claves: [/\bisr\b|impuesto sobre la renta|impuesto.*sueldo/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'isr-2026-o-2027', prioridad: 6, titulo: 'Cuánto menos impuesto pagas en 2027', tituloCorto: 'ISR 2026 contra 2027', corto: 'Lo que cambia con la Ley 30-26.',
    desc: 'Compara el impuesto sobre la renta de tu sueldo con la tabla de 2026 y la nueva de 2027.',
    fuentes: [F.isr, F.ley30], ayuda: 'La Ley 30-26 subió el mínimo exento de 416,220 a 480,000 pesos al año y corrió los tramos. También creó uno de 27% para lo que pasa de 4,800,000. Si en enero tu descuento no baja, pregunta en recursos humanos qué tabla usaron.',
    campos: [din('s', 'Sueldo por mes', 65000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const a = neto(v.s, 2026), b = neto(v.s), d = a.isr - b.isr; return salida(d >= 0 ? 'Te quedan de más por mes' : 'Pagas de más por mes', Math.abs(d), [['Impuesto por mes en 2026', a.isr], ['Impuesto por mes en 2027', b.isr], ['En todo el año', Math.abs(d) * 12]], d > 0 ? `Desde enero de 2027 te llegan <strong>${$f(d)}</strong> más cada mes con el mismo sueldo.` : d < 0 ? 'Tu sueldo entra en el tramo nuevo de 27%.' : 'Con ese sueldo no pagabas impuesto antes y tampoco ahora.'); },
    claves: [/2026.*2027|tabla nueva|reforma/], desdeTexto: h => ({ s: h.montos.find(x => x > 2100) })
  });

  I({
    id: 'isr-independiente', prioridad: 5, titulo: 'Impuesto sobre la renta si trabajas por tu cuenta', tituloCorto: 'ISR independiente', corto: 'Con tus gastos y lo que te retuvieron.',
    desc: 'Calcula el impuesto anual de una persona que factura por su cuenta y cuánto falta pagar después de las retenciones.',
    fuentes: [F.isr, F.aviso], ayuda: `Se paga sobre tus ingresos menos los gastos del trabajo con comprobante. ${TRAMOS} La declaración IR-1 de un año se presenta hasta el 31 de marzo del siguiente: la de 2026 usa todavía la tabla de 2026.`,
    campos: [din('i', 'Ingresos del año, sin ITBIS', 1200000), din('g', 'Gastos con comprobante', 300000), din('r', 'Lo que ya te retuvieron', 40000), op('a', 'Año de los ingresos', '2027', [['2027', '2027'], ['2026', '2026']])],
    calcular(v) { if (!(v.i > 0)) return error('Escribe tus ingresos.'); const b = pos(v.i - pos(v.g)), t = isr(b, +v.a), x = t.x - pos(v.r); return salida(x >= 0 ? 'Te falta pagar' : 'Saldo a tu favor', Math.abs(x), [['Ganancia gravada', b], ['Impuesto del año', t.x], ['Tu tramo más alto', t.p, 'pct'], ['Guarda por cada 100 pesos cobrados', t.x / v.i * 100]], x >= 0 ? `El impuesto del año es ${$f(t.x)} y todavía debes <strong>${$f(x)}</strong>.` : `Te retuvieron más de lo que debes. Puedes usar <strong>${$f(-x)}</strong> a favor o pedir su devolución.`); },
    claves: [/independiente.*(impuesto|renta)|ir-?1|declar.*renta/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'itbis', prioridad: 2, titulo: 'Calculadora de ITBIS', tituloCorto: 'ITBIS', corto: 'Súmalo o sácalo de un precio.',
    desc: 'Agrega el 18% de ITBIS a un precio o descubre cuánto ITBIS trae un precio que ya lo incluye.',
    fuentes: [F.ley30], ayuda: 'La tasa general es 18%. Los alimentos básicos sin procesar, las medicinas, los libros, la salud y la educación no lo pagan, y unos pocos productos tienen una tasa reducida de 16%. En la factura con comprobante tiene que aparecer separado.',
    campos: [din('m', 'Monto', 2500), op('q', '¿Qué quieres hacer?', 'mas', [['mas', 'Sumar el ITBIS'], ['menos', 'Sacarlo del precio']]), op('t', 'Tasa', '18', [['18', '18%'], ['16', '16%']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const k = v.t / 100, b = v.q === 'mas' ? v.m : v.m / (1 + k), i = b * k; return salida(v.q === 'mas' ? 'Precio con ITBIS' : 'Precio sin ITBIS', v.q === 'mas' ? b + i : b, [['ITBIS', i], v.q === 'mas' ? ['Precio sin ITBIS', b] : ['Precio con ITBIS', v.m]], v.q === 'mas' ? `A ${$f(b)} se le suman ${$f(i)} y queda en <strong>${$f(b + i)}</strong>.` : `De ${$f(v.m)}, <strong>${$f(i)}</strong> son ITBIS. No se saca restando 18%, porque el impuesto se calculó sobre el precio original.`); },
    claves: [/itbis|\biva\b/], desdeTexto: h => ({ m: primero(h), q: /sin itbis|sacar|quitar|incluid|desglos/.test(h.texto) ? 'menos' : undefined })
  });

  I({
    id: 'itbis-por-pagar', prioridad: 8, titulo: 'ITBIS por pagar en el mes (IT-1)', tituloCorto: 'ITBIS del mes', corto: 'El que cobraste menos el que pagaste.',
    desc: 'Calcula cuánto ITBIS tienes que pagar a la DGII en el mes o qué saldo a favor te queda.',
    fuentes: [F.ley30], ayuda: 'Al ITBIS que cobraste en tus ventas se le resta el de tus compras con comprobante de crédito fiscal, lo que te retuvieron y el saldo a favor del mes anterior. Se declara en el IT-1 hasta el día 20 del mes siguiente, aunque no hayas vendido.',
    campos: [din('v', 'Ventas del mes, sin ITBIS', 200000), din('c', 'Compras con comprobante, sin ITBIS', 120000), din('r', 'ITBIS que te retuvieron', 0), din('f', 'Saldo a favor del mes anterior', 0)],
    calcular(v) { const a = pos(v.v) * 0.18, b = pos(v.c) * 0.18, x = a - b - pos(v.r) - pos(v.f); if (!a && !b) return error('Escribe tus ventas y compras.'); return salida(x >= 0 ? 'Pagas a la DGII' : 'Saldo a favor', Math.abs(x), [['ITBIS que cobraste', a], ['ITBIS de tus compras', b]], x >= 0 ? `Tienes que pagar <strong>${$f(x)}</strong>. Ese dinero no es ganancia: apártalo cuando cobras.` : `Te queda <strong>${$f(-x)}</strong> a favor para el mes que viene.`); },
    claves: [/it-?1\b|itbis.*(mes|pagar|declar)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'factura-honorarios', prioridad: 3, titulo: 'Factura por honorarios: cuánto te pagan de verdad', tituloCorto: 'Factura con retenciones', corto: 'ITBIS y retenciones del profesional.',
    desc: 'Calcula cuánto te deposita una empresa por una factura de servicios después de las retenciones del ISR y del ITBIS.',
    fuentes: [F.aviso, F.ley30s], ayuda: 'Desde el 1 de julio de 2026, la empresa que te paga honorarios te retiene 15% del monto como adelanto de tu impuesto sobre la renta. En servicios técnicos la retención efectiva es de 3%. Si eres persona física, también te retiene todo el ITBIS y lo paga por ti. Si tu cliente es una persona, no hay retención.',
    campos: [din('m', 'Monto de la factura, sin ITBIS', 50000), op('q', 'Tipo de trabajo', '15', [['15', 'Honorarios profesionales (15%)'], ['3', 'Servicio técnico o manual (3%)'], ['0', 'Le facturo a una persona, sin retención']]), siNo('i', '¿Tu servicio lleva ITBIS?', 'si')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const i = v.i === 'si' ? v.m * 0.18 : 0, r = v.m * v.q / 100, ri = +v.q ? i : 0, x = v.m + i - r - ri; return salida('Te depositan', x, [['Total de la factura', v.m + i], i && ['ITBIS', i], r && ['Retención de ISR', r], ri && ['Retención de ITBIS', ri]], [`Por ${$f(v.m)} de trabajo recibes <strong>${$f(x)}</strong>.`, r ? 'La retención de ISR no está perdida: la descuentas en tu declaración anual. Guarda la carta de retención.' : i ? 'El ITBIS lo pagas tú a la DGII en el IT-1.' : '']); },
    claves: [/honorario|factura.*retenci|retencion/], desdeTexto: conM
  });

  I({
    id: 'retenciones', prioridad: 9, titulo: 'Tabla de retenciones del ISR', tituloCorto: 'Retenciones del ISR', corto: 'Alquileres, dividendos, premios y más.',
    desc: 'Calcula la retención del impuesto sobre la renta según el tipo de pago, con los porcentajes de la Ley 30-26.',
    fuentes: [F.aviso, F.ley30], ayuda: 'Es lo que descuenta quien paga y luego entrega a la DGII. Algunas son un adelanto que restas en tu declaración. Otras son un pago definitivo: con eso se termina la obligación.',
    campos: [din('m', 'Monto del pago', 50000), op('q', 'Concepto', 'honorarios', [['honorarios', 'Honorarios a personas'], ['tecnico', 'Servicios técnicos y manuales'], ['alquiler', 'Alquiler a una persona'], ['dividendos', 'Dividendos'], ['estado', 'Pagos del Estado a proveedores'], ['otras', 'Otras rentas']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const [p, t] = { honorarios: [15, 'Es un adelanto: lo restas en tu declaración anual.'], tecnico: [3, 'Es un adelanto de tu impuesto.'], alquiler: [15, 'Es un pago definitivo: ese alquiler no se vuelve a gravar.'], dividendos: [10, 'Es un pago definitivo.'], estado: [5, 'Es un adelanto del impuesto de tu negocio.'], otras: [15, 'Confirma con la DGII si es adelanto o pago definitivo.'] }[v.q]; return salida('Retención', v.m * p / 100, [['Porcentaje', p, 'pct'], ['Recibes', v.m * (1 - p / 100)]], `De ${$f(v.m)} te quedan <strong>${$f(v.m * (1 - p / 100))}</strong>. ${t}`); },
    claves: [/retencion.*(alquiler|dividendo|estado)|dividendo/], desdeTexto: h => ({ m: primero(h), q: /alquiler/.test(h.texto) ? 'alquiler' : /dividendo/.test(h.texto) ? 'dividendos' : undefined })
  });

  I({
    id: 'rst', prioridad: 7, titulo: 'Régimen Simplificado de Tributación (RST)', tituloCorto: 'RST: régimen simplificado', corto: 'Una cuenta más fácil para negocios chicos.',
    desc: 'Calcula el impuesto por ingresos en el régimen simplificado y compáralo con el régimen normal.',
    fuentes: [F_RST, F.ley30], ayuda: `Para personas: a los ingresos se les resta 40% y los 480,000 exentos, y a lo que queda se le aplica la tabla del ISR. Para empresas: 7% de los ingresos. No hace falta llevar contabilidad completa. Desde 2027 la Ley 30-26 permite entrar con ingresos de hasta ${$f(D.rst.persona)} por año a las personas y ${$f(D.rst.empresa)} a las empresas. El reglamento nuevo estaba en borrador al cierre de esta revisión y prevé 9% y 11% para las empresas más grandes: confirma antes de cambiarte.`,
    campos: [op('q', 'Eres', 'persona', [['persona', 'Persona física'], ['empresa', 'Empresa (persona jurídica)']]), din('i', 'Ingresos del año, sin ITBIS', 1800000), din('g', 'Gastos reales con comprobante', 700000)],
    calcular(v) {
      if (!(v.i > 0)) return error('Escribe tus ingresos.'); const e = v.q === 'empresa', tope = e ? D.rst.empresa : D.rst.persona; if (v.i > tope) return error(`Ese ingreso pasa el tope del régimen: ${$f(tope)} por año.`);
      /* la tabla ya deja exentos los primeros 480,000: restar la exención y volver a aplicarla sería contarla dos veces */
      const x = e ? v.i * 0.07 : isr(v.i * 0.6).x, y = e ? pos(v.i - pos(v.g)) * 0.27 : isr(pos(v.i - pos(v.g))).x;
      return salida('Impuesto en el RST', x, [['En el régimen normal', y], ['Por mes, para apartar', x / 12], ['De tus ingresos', x / v.i * 100, 'pct']], Math.abs(x - y) < 1 ? 'Pagarías casi lo mismo en los dos.' : x < y ? `Con el simplificado pagas <strong>${$f(y - x)}</strong> menos.` : `Con el régimen normal pagarías <strong>${$f(x - y)}</strong> menos, porque tus gastos con comprobante son altos.`);
    },
    claves: [/\brst\b|simplificado/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'isr-empresa', prioridad: 14, titulo: 'Impuesto sobre la renta de una empresa', tituloCorto: 'ISR de empresas', corto: '27% de la ganancia.',
    desc: 'Calcula el impuesto anual de una SRL u otra empresa y lo que queda para los socios después de los dividendos.',
    fuentes: [F.ley30, { t: 'Revista Mercado: ISR en 2027', url: 'https://revistamercado.do/market-brief/finanzas/isr-republica-dominicana-2027-impuestos-empresas-salarios-altos/' }], ayuda: 'La tasa es 27% de la ganancia. Entre 2026 y 2028 las empresas con ingresos de 1,000 millones de pesos o más pagan 30%. Si repartes ganancias a los socios se retiene otro 10%. La declaración IR-2 vence 120 días después del cierre del año fiscal.',
    campos: [din('i', 'Ingresos del año', 6000000), din('g', 'Gastos deducibles', 4500000), pct('d', 'Parte de la ganancia que repartes', 100)],
    calcular(v) { const u = pos(v.i) - pos(v.g); if (!(v.i > 0)) return error('Escribe los ingresos.'); if (u <= 0) return salida('Impuesto', 0, [['Pérdida del año', -u]], 'Con pérdida no hay impuesto sobre la ganancia. Puede corresponder el impuesto a los activos: consulta con tu contador.'); const p = v.i >= 1e9 ? 30 : 27, x = u * p / 100, q = (u - x) * Math.min(100, pos(v.d)) / 100; return salida('Impuesto de la empresa', x, [['Ganancia', u], ['Tasa', p, 'pct'], ['Retención por dividendos', q * 0.1], ['Reciben los socios', q * 0.9], ['Impuesto total sobre la ganancia', (x + q * 0.1) / u * 100, 'pct']], `De ${$f(u)} de ganancia, la empresa paga <strong>${$f(x)}</strong>.`, { barra: [['Impuesto', x, COR.b], ['Dividendos, retención', q * 0.1, COR.e], ['Queda', u - x - q * 0.1, COR.a]] }); },
    claves: [/(empresa|srl|ir-?2).*(impuesto|isr|renta)|impuesto.*(empresa|srl)/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'recargos-dgii', prioridad: 10, titulo: 'Recargos e intereses de la DGII por pagar tarde', tituloCorto: 'Recargos de la DGII', corto: '3% por mes más intereses.',
    desc: 'Calcula cuánto sube una deuda con la DGII por mora e intereses según los meses de atraso.',
    fuentes: [F.ley30, F.ley30s], ayuda: `Desde la Ley 30-26 el recargo por mora es de ${D.mora}% por cada mes o parte de mes, hasta llegar a 100% del impuesto. A eso se suma un interés de ${n(D.interes)}% por mes, que la DGII revisa. Para los impuestos vencidos antes de la ley, los porcentajes eran 10% el primer mes y 4% los siguientes.`,
    campos: [din('m', 'Impuesto que debes', 20000), num('k', 'Meses de atraso', 4, 'meses')],
    calcular(v) { const k = Math.ceil(pos(v.k)); if (!(v.m > 0 && k)) return error('Completa el monto y los meses.'); const r = v.m * Math.min(100, D.mora * k) / 100, i = v.m * D.interes * k / 100; return salida('Total a pagar', v.m + r + i, [['Recargo por mora', r], ['Intereses', i], ['Cada mes más suma', v.m * (D.mora + D.interes) / 100]], `El atraso agrega <strong>${$f(r + i)}</strong>. Si no puedes pagar todo, pide un acuerdo de pago: igual conviene declarar a tiempo.`, { barra: [['Impuesto', v.m, COR.a], ['Recargo', r, COR.b], ['Intereses', i, COR.e]] }); },
    claves: [/recargo|mora|atras.*(dgii|impuesto)|dgii.*(tarde|atras)/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  I({
    id: 'vencimientos-dgii', prioridad: 11, titulo: 'Vencimientos de la DGII', tituloCorto: 'Fechas de la DGII', corto: 'Qué se presenta y qué día.',
    desc: 'Elige un impuesto y mira la próxima fecha límite para declararlo y pagarlo en la DGII.',
    fuentes: [F.aviso, F.ley30], ayuda: 'Si el día cae en fin de semana o feriado, pasa al siguiente día laborable. Esta página hace ese cálculo: confirma siempre con el calendario que publica la DGII.',
    campos: [op('q', 'Impuesto o formulario', 'itbis', [['itbis', 'ITBIS (IT-1)'], ['ret', 'Retenciones (IR-3 e IR-17)'], ['606', 'Formatos 606 y 607'], ['ir1', 'Renta de personas (IR-1)'], ['ir2', 'Renta de empresas con cierre en diciembre (IR-2)'], ['ipi', 'IPI'], ['marbete', 'Marbete']]), dt('h', 'Desde', '2027-01-15')],
    calcular(v) {
      const h = parse(v.h); if (!h) return error('Elige la fecha.'); const [d, ms] = { itbis: [20], ret: [10], 606: [15], ir1: [31, [3]], ir2: [30, [4]], ipi: [11, [3, 9]], marbete: [31, [1]] }[v.q], L = [];
      for (let k = 0; k < 30 && L.length < 3; k++) { const b = new Date(h.getFullYear(), h.getMonth() + k, d); if (ms && !ms.includes(b.getMonth() + 1)) continue; const f = v.q === 'marbete' ? b : habil(b); if (f >= h) L.push(f); }
      return salida('Próximo vencimiento', fecha(L[0]), [['Faltan', dias(h, L[0]), 'num', 'días'], ['Después', fecha(L[1]), 'texto'], ['Y luego', fecha(L[2]), 'texto']], 'Aunque no hayas tenido movimiento, la declaración se presenta en cero.', { f: 'texto' });
    },
    claves: [/venc.*(dgii|impuesto|itbis)|cuando.*(declar|dgii)|606|607|ir-?(3|17)/], desdeTexto: h => ({ q: /606|607/.test(h.texto) ? '606' : /ir-?(3|17)/.test(h.texto) ? 'ret' : undefined })
  });

  I({
    id: 'ipi', prioridad: 12, titulo: 'IPI: impuesto al patrimonio inmobiliario', tituloCorto: 'IPI', corto: '1% de lo que pasa el mínimo exento.',
    desc: 'Calcula si tus viviendas y solares pagan IPI y cuánto es cada una de las dos cuotas.',
    fuentes: [F.ipi, F.ipi26], ayuda: `Se suma el valor de todas las viviendas, locales y solares urbanos que tiene una persona. Si pasa de ${$f(D.ipi)} (valor de 2026; el de 2027 lo publica la DGII en enero), se paga 1% del exceso, en dos cuotas: 11 de marzo y 11 de septiembre. No paga quien tiene más de 65 años y una sola vivienda.`,
    campos: [din('m', 'Valor total de tus inmuebles', 14000000), siNo('e', '¿Más de 65 años y una sola vivienda?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); if (v.e === 'si') return salida('IPI por año', 0, [['Te ahorras', pos(v.m - D.ipi) / 100]], 'Tienes derecho a la exención. Hay que pedirla en la DGII.'); const x = pos(v.m - D.ipi) / 100; return salida('IPI por año', x, [['Cada cuota', x / 2], ['Valor que paga', pos(v.m - D.ipi)], ['Mínimo exento', D.ipi]], x ? `Pagas <strong>${$f(x / 2)}</strong> en marzo y otro tanto en septiembre.` : `Tus inmuebles no llegan al mínimo, así que no pagas. Te faltan ${$f(D.ipi - v.m)} para empezar a pagar.`); },
    claves: [/\bipi\b|patrimonio inmobiliario|impuesto.*(casa|vivienda)/], desdeTexto: conM
  });

  I({
    id: 'venta-inmueble', prioridad: 17, titulo: 'Impuesto al vender una casa o un solar', tituloCorto: 'Ganancia al vender una casa', corto: '10% de la ganancia, y cuándo no se paga.',
    desc: 'Estima el impuesto de una persona por la ganancia de vender un inmueble con las reglas de la Ley 30-26.',
    fuentes: [F.ley30, F.ley30s], ayuda: 'La Ley 30-26 fijó 10% para las personas que venden un inmueble. No se paga si es tu vivienda y compras otra en seis meses, o si tienes más de 65 años y es tu vivienda habitual. El reglamento que define cómo se mide la ganancia estaba pendiente: aquí se ajusta el precio de compra por inflación, que es la regla del Código Tributario.',
    campos: [din('v', 'Precio de venta', 8000000), din('c', 'Precio de compra', 4500000), pct('i', 'Inflación total desde la compra', 35), din('g', 'Mejoras y gastos con comprobante', 200000), siNo('e', '¿Compras otra vivienda en 6 meses o tienes más de 65?')],
    calcular(v) { if (!(v.v > 0 && v.c > 0)) return error('Completa los dos precios.'); const k = v.c * (1 + pos(v.i) / 100) + pos(v.g), g = pos(v.v - k), x = g * 0.1; return salida(v.e === 'si' ? 'Impuesto, con la exención' : 'Impuesto estimado', v.e === 'si' ? 0 : x, [['Compra ajustada y gastos', k], ['Ganancia', g], v.e === 'si' && ['Te ahorras', x]], v.e === 'si' ? 'Si era tu vivienda y cumples la condición, no pagas. Pide la constancia en la DGII.' : g ? `El impuesto sería de <strong>${$f(x)}</strong>. Confírmalo antes de firmar, porque falta el reglamento.` : 'Descontando la inflación no hay ganancia, así que no habría impuesto.'); },
    claves: [/ganancia de capital|vender.*(casa|solar|apartamento)|venta.*(casa|inmueble)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'herencia', prioridad: 15, titulo: 'Impuesto sobre sucesiones: cuánto paga una herencia', tituloCorto: 'Impuesto de herencia', corto: '3% de lo heredado.',
    desc: 'Calcula el impuesto que paga una herencia después de restar deudas y gastos del funeral, y el plazo para declararla.',
    fuentes: [F.ley30, F.ley30s], ayuda: 'Se paga 3% de lo que deja la persona, menos sus deudas y gastos. Con la Ley 30-26 no pagan las herencias de menos de un millón de pesos, o de menos de dos millones si pasan a padres, hijos o cónyuge. Hay 90 días para declararla desde la muerte.',
    campos: [din('b', 'Valor de los bienes', 6000000), din('d', 'Deudas y gastos', 300000), siNo('l', '¿La heredan hijos, padres o cónyuge?', 'si'), num('h', 'Herederos', 3), dt('f', 'Fecha de la muerte', '2027-01-10')],
    calcular(v) { const m = pos(pos(v.b) - pos(v.d)), f = parse(v.f), h = Math.max(1, entero(v.h)); if (!(v.b > 0)) return error('Escribe el valor de los bienes.'); const e = m < (v.l === 'si' ? 2e6 : 1e6), x = e ? 0 : m * 0.03; return salida('Impuesto', x, [['Herencia neta', m], ['A cada heredero le queda', (m - x) / h], f && ['Se declara hasta', fecha(mas(f, 90)), 'texto']], e ? 'La herencia no llega al mínimo que paga impuesto. Igual hay que presentar la declaración para pasar los bienes a los herederos.' : `La sucesión paga <strong>${$f(x)}</strong>, sin contar abogado ni transferencia de los títulos.`); },
    claves: [/herencia|sucesion|heredar/], desdeTexto: h => ({ b: primero(h) })
  });

  I({
    id: 'gastos-educativos', prioridad: 13, titulo: 'Devolución por gastos educativos', tituloCorto: 'Gastos educativos', corto: 'Recupera impuesto por colegio y universidad.',
    desc: 'Calcula cuánto baja tu impuesto sobre la renta por lo que pagas en colegio o universidad para ti o tus hijos.',
    fuentes: [{ t: 'DGII: gastos educativos', url: 'https://dgii.gov.do/contribuyentesRegistrados/personaFisica/gastosEducativos' }, F.ley30s], ayuda: `Puedes restar de tu ingreso los pagos de educación con comprobante, hasta 10% de tu ingreso gravado y sin pasar de 30% del mínimo exento, que son ${$f(480000 * 0.3)} con el valor de 2027. Se pide en la DGII a comienzos del año siguiente.`,
    campos: [din('s', 'Sueldo por mes', 80000), din('g', 'Gastos educativos del año', 150000)],
    calcular(v) { if (!(v.s > 0 && v.g > 0)) return error('Completa el sueldo y los gastos.'); const b = (v.s - tss(v.s).x) * 12, a = isr(b).x; if (!a) return error('Con ese sueldo no pagas impuesto, así que no hay nada que devolver.'); const t = Math.min(b * 0.1, 144000), d = Math.min(v.g, t), x = a - isr(b - d).x; return salida('Recuperas', x, [['Gasto que puedes restar', d], ['Tu tope', t], ['Impuesto del año sin restarlo', a]], `La DGII te devolvería cerca de <strong>${$f(x)}</strong>. Pide siempre comprobante con tu cédula.`); },
    claves: [/educativ|colegio|universidad/], desdeTexto: h => ({ s: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'impuesto-transferencias', prioridad: 16, titulo: 'Impuesto de 0.20% a cheques y transferencias', tituloCorto: 'Impuesto a transferencias', corto: 'Subió con la Ley 30-26.',
    desc: 'Calcula cuánto te cobran por transferir dinero a otra persona o pagar con cheque.',
    fuentes: [F.aviso, F.ley30], ayuda: 'Desde el 3 de julio de 2026 es de 2 pesos por cada 1,000. Lo paga quien envía. No se cobra al sacar dinero del cajero, al mover dinero entre tus propias cuentas, al pagar con tarjeta ni al pagar impuestos o la TSS.',
    campos: [din('m', 'Monto de cada transferencia', 25000), num('k', 'Cuántas haces por mes', 4), din('c', 'Comisión del banco por cada una', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const x = v.m * D.cheque / 100, k = Math.max(1, entero(v.k)); return salida('Impuesto por transferencia', x, [v.c > 0 && ['Con la comisión del banco', x + v.c], ['Por mes', (x + pos(v.c)) * k], ['Por año', (x + pos(v.c)) * k * 12]], `Enviar ${$f(v.m)} te cuesta <strong>${$f(x)}</strong> de impuesto.`); },
    claves: [/transferenci|cheque|0\.?20|lbtr/], desdeTexto: conM
  });

  I({
    id: 'premios-loteria', prioridad: 20, titulo: 'Impuesto a premios de lotería y bancas', tituloCorto: 'Premios de lotería', corto: 'Cuánto te llega si ganas.',
    desc: 'Calcula el impuesto que te descuentan por un premio de lotería, rifa, sorteo o banca de apuestas.',
    fuentes: [F.ley30, F.aviso], ayuda: 'Los premios de lotería, rifas y sorteos pagan 25%. En las bancas de lotería y deportivas, 15% si el premio está entre 200,001 y 600,000 pesos, y 25% si es mayor. El descuento lo hace quien paga y es definitivo.',
    campos: [din('m', 'Premio', 500000), op('q', 'Dónde ganaste', 'banca', [['banca', 'Banca de lotería o deportiva'], ['loteria', 'Lotería electrónica, rifa o sorteo']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el premio.'); const p = v.q === 'loteria' ? 25 : v.m > 600000 ? 25 : v.m > 200000 ? 15 : 0, x = v.m * p / 100; return salida('Te entregan', v.m - x, [['Impuesto', x], ['Porcentaje', p, 'pct']], p ? `De ${$f(v.m)} te descuentan <strong>${$f(x)}</strong>.` : 'Los premios de banca hasta 200,000 pesos no tienen ese descuento.'); },
    claves: [/premio|loteria|loto|banca de/], desdeTexto: conM
  });

  I({
    id: 'compras-por-internet', prioridad: 4, titulo: 'Compras por internet: impuestos y courier', tituloCorto: 'Compras por courier', corto: 'Hasta 200 dólares no pagas impuesto.',
    desc: 'Calcula cuánto te cuesta traer un paquete a República Dominicana: compra, libras, arancel e ITBIS.',
    fuentes: [{ t: 'Revista Mercado: impuestos de las compras por internet', url: 'https://revistamercado.do/technology/devices/que-impuestos-pagas-al-comprar-por-internet-desde-rd-lo-que-cobra-aduanas-despues-de-los-us200/' }], ayuda: 'Las compras de hasta 200 dólares que llegan por courier no pagan impuestos. Si pasan, se paga el arancel del producto y 18% de ITBIS sobre el valor con flete y seguro. El arancel va de 0 a 20% en la mayoría de los productos: 20% es común en ropa y calzado. Partir una compra en varios paquetes puede hacer que Aduanas los sume.',
    campos: [din('u', 'Compra, en dólares', 150), num('l', 'Peso', 4, 'libras'), num('p', 'Precio por libra del courier, en dólares', 3.5, 'dólares'), num('t', 'Dólar', D.dolar[1], 'pesos'), pct('a', 'Arancel del producto', 20)].map(c => c.id === 'u' ? { ...c, tipo: 'num', u: 'dólares' } : c),
    calcular(v) { const f = pos(v.l) * pos(v.p); if (!(v.u > 0 && v.t > 0)) return error('Completa la compra y el precio del dólar.'); const b = v.u + f, g = v.u > 200, a = g ? b * pos(v.a) / 100 : 0, i = g ? (b + a) * 0.18 : 0, x = (b + a + i) * v.t; return salida('Te sale en', x, [['La compra', v.u * v.t], ['Courier', f * v.t], g && ['Arancel', a * v.t], g && ['ITBIS', i * v.t]], g ? `Como pasa de 200 dólares, pagas <strong>${$f((a + i) * v.t)}</strong> de impuestos.` : 'No pagas impuestos: está dentro de los 200 dólares.', { barra: [['Compra', v.u * v.t, COR.a], ['Courier', f * v.t, COR.d], g && ['Impuestos', (a + i) * v.t, COR.b]].filter(Boolean) }); },
    claves: [/courier|amazon|shein|temu|internet|aduana|paquete/], desdeTexto: h => ({ u: primero(h) })
  });

  I({
    id: 'propina-legal', prioridad: 18, titulo: 'Cuenta del restaurante: ITBIS y propina legal', tituloCorto: 'Cuenta del restaurante', corto: '18% más 10% sobre el menú.',
    desc: 'Calcula cuánto vas a pagar en un restaurante con ITBIS y propina legal, y cuánto pone cada uno.',
    fuentes: [F.codigo, F.ley30], ayuda: 'Al precio del menú se le suma 18% de ITBIS y 10% de propina de ley, que es para los empleados. Los dos se calculan sobre el precio sin impuestos: en total, 28%. La propina extra es voluntaria.',
    campos: [din('m', 'Precio del menú', 1800), num('k', 'Personas', 2), pct('x', 'Propina extra', 0), siNo('i', '¿El menú ya incluye los impuestos?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const b = v.i === 'si' ? v.m / 1.28 : v.m, e = b * pos(v.x) / 100, t = b * 1.28 + e, k = Math.max(1, entero(v.k)); return salida('Total de la cuenta', t, [['Consumo', b], ['ITBIS', b * 0.18], ['Propina legal', b * 0.1], e && ['Propina extra', e], k > 1 && ['Cada uno pone', t / k]], `Pagarás <strong>${$f(t)}</strong>${k > 1 ? `, ${$f(t / k)} cada uno` : ''}.`); },
    claves: [/propina|restaurante|cuenta de comer/], desdeTexto: conM
  });

  I({
    id: 'factura-telefono', prioridad: 19, titulo: 'Impuestos en el teléfono, internet y cable', tituloCorto: 'Factura del teléfono', corto: '30% sobre el plan.',
    desc: 'Calcula el total de tu factura de celular, internet o cable con los tres impuestos que lleva.',
    fuentes: [F.ley30], ayuda: 'Las telecomunicaciones pagan 18% de ITBIS, 10% de impuesto selectivo y 2% para el Indotel: 30% en total. En las recargas de prepago ya viene descontado.',
    campos: [din('m', 'Monto', 1500), op('q', 'Ese monto es', 'sin', [['sin', 'El precio del plan, sin impuestos'], ['con', 'Lo que pagas en total']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const b = v.q === 'sin' ? v.m : v.m / 1.3; return salida(v.q === 'sin' ? 'Pagas en total' : 'Precio sin impuestos', v.q === 'sin' ? b * 1.3 : b, [['ITBIS', b * 0.18], ['Impuesto selectivo', b * 0.1], ['Indotel', b * 0.02], ['Impuestos en un año', b * 3.6]], `De cada factura, <strong>${$f(b * 0.3)}</strong> son impuestos.`); },
    claves: [/telefono|celular|claro|altice|cable|factura.*internet/], desdeTexto: conM
  });

  /* ---------- Validar documentos ---------- */
  const digitos = s => String(s || '').replace(/\D/g, '');
  const cedulaVale = s => { let t = 0; for (let i = 0; i < 10; i++) { let x = +s[i] * (i % 2 ? 2 : 1); if (x > 9) x -= 9; t += x; } return (10 - t % 10) % 10 === +s[10]; };
  const rncVale = s => { const t = [7, 9, 8, 6, 5, 4, 3, 2].reduce((a, p, i) => a + p * s[i], 0) % 11; return (t === 0 ? 2 : t === 1 ? 1 : 11 - t) === +s[8]; };
  R({
    cat: 'utiles', id: 'validar-cedula-rnc', prioridad: 4, titulo: 'Validar una cédula o un RNC', tituloCorto: 'Validar cédula o RNC', corto: 'Comprueba el dígito verificador.',
    desc: 'Escribe una cédula dominicana o un RNC y mira si el número está bien formado.',
    fuentes: [{ t: 'DGII: consulta de RNC', url: 'https://dgii.gov.do/herramientas/consultas/Paginas/RNC.aspx' }], ayuda: 'La cédula tiene 11 números y el RNC de una empresa, 9. El último sale de una cuenta con los anteriores, y eso detecta casi todos los errores al escribir. No consulta ninguna base de datos: no dice de quién es ni si está activo. El número no sale de tu navegador.',
    campos: [txt('n', 'Cédula o RNC', '101010632')],
    calcular(v) { const s = digitos(v.n); if (s.length !== 11 && s.length !== 9) return error('Escribe los 11 números de la cédula o los 9 del RNC.'); const c = s.length === 11, ok = c ? cedulaVale(s) : rncVale(s); return salida(c ? 'La cédula' : 'El RNC', ok ? (c ? 'está bien escrita' : 'está bien escrito') : 'no coincide', [['Con guiones', c ? `${s.slice(0, 3)}-${s.slice(3, 10)}-${s[10]}` : `${s[0]}-${s.slice(1, 3)}-${s.slice(3, 8)}-${s[8]}`, 'texto']], ok ? 'El número está bien formado. Para saber si está activo, búscalo en la página de la DGII.' : 'Revisa si cambiaste algún número. Hay algunas cédulas viejas que son reales y no cumplen esta cuenta: ante la duda, consulta en la DGII o en la Junta Central Electoral.', { f: 'texto' }); },
    claves: [/cedula|\brnc\b/], desdeTexto: h => ({ n: (h.texto.match(/\d[\d-]{8,}/) || [])[0] })
  });
})();
