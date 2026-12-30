/* Paraguay: IVA, IRP, IDU, inmuebles y vehículos */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, F, entero, pos, irp, parse, dias, fecha, pago, venceRuc, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'impuestos' }, d)), us = x => C.fmt(x, 'usd', 'py');
  const conM = h => ({ m: primero(h) });
  const F_COMPRA = { t: 'LockerHaus: impuestos por compras del exterior', url: 'https://www.lockerhaus.com/blog/impuestos-compras-por-internet-latinoamerica' };

  T({
    id: 'iva', prioridad: 8, titulo: 'Calculadora de IVA en Paraguay', tituloCorto: 'IVA', corto: 'Agregar o sacar el 10 % o el 5 %.',
    desc: 'Sumá el IVA a un precio o sacalo de un total, con la tasa de 10 % o la reducida de 5 %.',
    fuentes: [F.iva, F.ley6380], ayuda: 'La tasa general es 10 %. Pagan 5 % los alquileres y ventas de inmuebles, los medicamentos, los productos del campo y varios alimentos: arroz, fideos, aceite, yerba, leche, huevos, harina y sal. Para sacar el IVA de un total de 10 % se divide por 11. En uno de 5 %, por 21.',
    campos: [din('m', 'Monto', 250000), op('t', 'Tasa', '10', [['10', '10 %'], ['5', '5 %']]), op('q', 'El monto', 'c', [['c', 'Ya tiene IVA'], ['s', 'No tiene IVA']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí un monto.'); const k = v.t / 100, b = v.q === 'c' ? v.m / (1 + k) : v.m, i = b * k; return salida(v.q === 'c' ? 'IVA incluido' : 'Total con IVA', v.q === 'c' ? i : b + i, [['Precio sin IVA', b], [`IVA (${v.t} %)`, i], ['Total', b + i]], `Sin IVA son ${$f(b)}, el IVA es <strong>${$f(i)}</strong> y el total, ${$f(b + i)}.`, { barra: [['Precio', b, COR.a], ['IVA', i, COR.b]] }); },
    claves: [/\biva\b/], desdeTexto: h => Object.assign(conM(h), { q: /(sin|mas|agregar|sumar)/.test(h.texto) ? 's' : 'c', t: /\b5 ?%/.test(h.texto) ? '5' : '10' })
  });

  T({
    id: 'iva-mensual', prioridad: 11, titulo: 'IVA a pagar a la DNIT este mes', tituloCorto: 'IVA mensual', corto: 'IVA de tus ventas menos el de tus compras.',
    desc: 'Calculá cuánto IVA tenés que declarar en el mes con tus facturas de venta y de compra, y qué día vence.',
    fuentes: [F.iva, F.vence], ayuda: 'Al IVA de las facturas que emitiste se le resta el IVA de las compras relacionadas con tu actividad. Poné los totales con IVA incluido. Si las compras superan a las ventas, queda un saldo a favor para el mes siguiente.',
    campos: [din('v', 'Ventas con IVA de 10 %', 11000000), din('v5', 'Ventas con IVA de 5 %', 0), din('c', 'Compras con IVA de 10 %', 4400000), din('c5', 'Compras con IVA de 5 %', 0), din('s', 'Saldo a favor y retenciones', 0), op('r', 'Último número de tu RUC (sin el verificador)', '0', [...'0123456789'].map(x => [x, x]))],
    calcular(v) {
      const a = pos(v.v) / 11 + pos(v.v5) / 21, b = pos(v.c) / 11 + pos(v.c5) / 21, x = a - b - pos(v.s), h = new Date(); h.setHours(0, 0, 0, 0);
      return salida(x >= 0 ? 'IVA a pagar' : 'Saldo a favor', Math.abs(x), [['IVA de tus ventas', a], ['IVA de tus compras', 0 - b], pos(v.s) && ['Saldo y retenciones', 0 - v.s], ['Próximo vencimiento', fecha(venceRuc(+v.r, h)), 'texto']], x >= 0 ? `Tenés que pagar <strong>${$f(x)}</strong>. Separá ese dinero cuando cobrás.` : `Te quedan <strong>${$f(-x)}</strong> para el mes que viene.`);
    },
    claves: [/iva.*(dnit|mes|ventas|compras|pagar|declar)/], desdeTexto: h => ({ v: primero(h) })
  });

  const venceCampo = () => op('q', '¿Qué vence?', 'iva', [['iva', 'IVA mensual'], ['irp', 'IRP, IRE SIMPLE (marzo)'], ['res', 'RESIMPLE (mar, jun, set, dic)']]);
  T({
    id: 'vencimientos-ruc', prioridad: 10, titulo: 'Cuándo vence tu impuesto según el RUC', tituloCorto: 'Vencimientos por RUC', corto: 'Tu día según el último número.',
    desc: 'Poné tu RUC y mirá qué día te toca pagar el IVA, el IRP o el RESIMPLE, con feriados y fines de semana corridos.',
    fuentes: [F.vence], ayuda: 'El día depende del último número del RUC, sin contar el dígito verificador: 0, día 7; 1, día 9; 2, 11; 3, 13; 4, 15; 5, 17; 6, 19; 7, 21; 8, 23; 9, 25. Si cae en fin de semana o feriado, pasa al día hábil siguiente.',
    campos: [txt('r', 'RUC, sin el verificador', '1234567'), venceCampo()],
    calcular(v) {
      const s = String(v.r || '').split('-')[0].replace(/\D/g, ''); if (!s) return error('Escribí tu RUC.'); const g = +s.slice(-1), h = new Date(); h.setHours(0, 0, 0, 0);
      const M = { iva: null, irp: [3], res: [3, 6, 9, 12] }[v.q], L = []; let d = h; for (let k = 0; k < 4; k++) { const x = venceRuc(g, d, M); if (!x) break; L.push(x); d = new Date(x.getFullYear(), x.getMonth() + 1, 1); }
      return salida('Próximo vencimiento', fecha(L[0]), [['Tu número', g, 'num'], ['Faltan', dias(h, L[0]), 'num', 'días'], ...L.slice(1, v.q === 'irp' ? 2 : 4).map(x => ['Después', fecha(x), 'texto'])], `Con RUC terminado en ${g}, te toca el <strong>${fecha(L[0])}</strong>.`, { f: 'texto' });
    },
    claves: [/vencimiento|cuando (vence|pago)|\bruc\b.*(vence|dia)/], desdeTexto: h => ({ r: (/\d{5,8}/.exec(h.texto) || [])[0] })
  });

  T({
    id: 'irp-servicios', prioridad: 9, titulo: 'Calculadora de IRP por sueldos y servicios', tituloCorto: 'IRP: sueldos y honorarios', corto: 'Si te toca declarar y cuánto pagás.',
    desc: 'Mirá si pasás los 80 millones al año, cuánto podés restar con tus facturas y cuánto pagás de Impuesto a la Renta Personal.',
    fuentes: [F.irp, F.irpPwc, F.ley6380], ayuda: 'Se declara si tus ingresos del año pasan los 80 millones de guaraníes. A los ingresos se les restan el IPS y los gastos con factura a tu nombre: comida, ropa, salud, educación, vivienda, ocio y otros, tuyos y de tu familia a cargo. Sobre lo que queda se paga 8 % hasta 50 millones, 9 % hasta 150 y 10 % por encima. El aguinaldo no paga.',
    campos: [din('s', 'Sueldos del año, sin aguinaldo', 96000000), din('h', 'Honorarios facturados en el año, sin IVA', 0), siNo('i', '¿Te descuentan IPS del sueldo?', 'si'), din('g', 'Gastos con factura en el año', 60000000)],
    calcular(v) {
      const b = pos(v.s) + pos(v.h), a = v.i === 'si' ? pos(v.s) * 0.09 : 0, r = pos(b - a - pos(v.g)); if (!b) return error('Escribí tus ingresos.');
      if (b <= D.irpPiso) return salida('IRP del año', 0, [['Ingresos', b], ['Te falta para llegar al límite', D.irpPiso - b]], 'No pasás los 80 millones: <strong>no pagás IRP</strong> este año.');
      const x = irp(r);
      return salida('IRP del año', x, [['Ingresos', b], ['Aportes al IPS', 0 - a], ['Gastos con factura', 0 - pos(v.g)], ['Renta que paga', r], ['Sobre tus ingresos', x / b * 100, 'pct'], ['Pagarías sin facturas', irp(b - a)]], [`Pagás <strong>${$f(x)}</strong>, en marzo del año siguiente.`, `Tus facturas te ahorran ${$f(irp(b - a) - x)}.`]);
    },
    claves: [/\birp\b|renta personal|impuesto.*(sueldo|honorario)/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'irp-gastos', prioridad: 16, titulo: 'Cuánto te ahorra pedir factura', corto: 'Lo que cada gasto te baja del IRP.',
    desc: 'Poné un gasto con factura a tu nombre y mirá cuánto menos pagás de IRP por tenerla.',
    fuentes: [F.irp, F.irpPwc], ayuda: 'El ahorro es tu última tasa de IRP multiplicada por el gasto. La compra de un vehículo se puede restar una vez cada tres años y la de una vivienda, cada cinco.',
    campos: [din('b', 'Ingresos del año, menos IPS', 130000000), din('g', 'Gastos con factura que ya tenés', 40000000), din('x', 'Gasto nuevo con factura', 5000000)],
    calcular(v) {
      if (!(v.b > 0 && v.x > 0)) return error('Completá los datos.'); if (v.b <= D.irpPiso) return salida('Ahorro', 0, [], 'Con esos ingresos no pagás IRP, así que la factura no baja tu impuesto.');
      const a = irp(pos(v.b - pos(v.g))), c = irp(pos(v.b - pos(v.g) - v.x));
      return salida('Pagás menos', a - c, [['IRP sin ese gasto', a], ['IRP con ese gasto', c], ['Gastos para no pagar nada', pos(v.b - pos(v.g))]], a > c ? `Esa factura te ahorra <strong>${$f(a - c)}</strong>. No conviene gastar solo por el impuesto: por cada 100 que gastás, recuperás menos de 10.` : 'Ya no tenías renta que pagar: esta factura no cambia nada.');
    },
    claves: [/(pedir|juntar|con) factura|deduc/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'irp-alquiler', prioridad: 13, titulo: 'Impuestos por alquilar una propiedad', tituloCorto: 'Impuestos por alquilar', corto: 'IVA de 5 % e IRP de 8 %.',
    desc: 'Si sos dueño y alquilás, calculá el IVA que cobrás, el IRP que pagás y lo que te queda limpio.',
    fuentes: [F.rgc, F.iva], ayuda: 'El alquiler lleva 5 % de IVA. Para el IRP podés suponer que tu ganancia es la mitad del alquiler, sin comprobantes, o restar los gastos reales con factura. Sobre esa ganancia se paga 8 %. Alquilar como empresa tiene otras reglas.',
    campos: [din('a', 'Alquiler por mes, sin IVA', 3000000), din('g', 'Gastos con factura por mes', 300000, 'Reparaciones, impuestos, administración…'), num('m', 'Meses alquilados en el año', 12, 'meses')],
    calcular(v) {
      if (!(v.a > 0)) return error('Escribí el alquiler.'); const m = pos(v.m), b = v.a * m, p = b * 0.5 * 0.08, r = pos(b - pos(v.g) * m) * 0.08, x = Math.min(p, r);
      return salida('Te queda en el año', b - pos(v.g) * m - x, [['Alquileres sin IVA', b], ['IVA que cobrás y pasás a la DNIT', b * 0.05], ['IRP con la mitad presunta', p], ['IRP con gastos reales', r], ['Recibo del inquilino por mes', v.a * 1.05]], `Pagás <strong>${$f(x)}</strong> de IRP con la opción más barata: ${p <= r ? 'la mitad presunta' : 'los gastos reales'}.`);
    },
    claves: [/(impuesto|irp|iva).*alquil|alquil.*(impuesto|iva|factura)/], desdeTexto: h => ({ a: primero(h) })
  });

  T({
    id: 'irp-venta-inmueble', prioridad: 15, titulo: 'Impuestos al vender una casa o un terreno', tituloCorto: 'Impuestos por vender un inmueble', corto: 'IRP e IVA de la venta.',
    desc: 'Calculá cuánto IRP y cuánto IVA se paga al vender un inmueble en Paraguay si lo vende una persona.',
    fuentes: [F.rgc, F.iva], ayuda: 'Para el IRP la ganancia es lo que sea menor: 30 % del precio de venta o lo que ganaste de verdad. Sobre eso se paga 8 %, es decir, 2,4 % del precio como máximo. El IVA de un inmueble es 5 % sobre 30 % del precio, o sea 1,5 %, y se aplica a quien vende de forma habitual o está inscripto: confirmalo con tu contador.',
    campos: [din('p', 'Precio de venta', 450000000), din('c', 'Lo que te costó, con gastos y mejoras', 380000000), siNo('i', '¿Te corresponde facturar IVA?')],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí el precio.'); const r = pos(v.p - pos(v.c)), g = Math.min(v.p * 0.3, r), x = g * 0.08, i = v.i === 'si' ? v.p * 0.015 : 0;
      return salida('Impuestos de la venta', x + i, [['Ganancia real', r], ['30 % del precio', v.p * 0.3], ['IRP (8 % de la menor)', x], i && ['IVA (1,5 % del precio)', i], ['Te queda', v.p - x - i]], `Pagás <strong>${$f(x + i)}</strong>, el ${n((x + i) / v.p * 100, 2)} % del precio.`);
    },
    claves: [/(vend|venta).*(casa|terreno|inmueble|propiedad|lote)/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'impuesto-premios', prioridad: 25, titulo: 'Impuesto sobre premios y sorteos', corto: '8 % desde 500.000 guaraníes.',
    desc: 'Si ganaste un sorteo, una rifa o un juego de azar, mirá cuánto te descuentan y cuánto recibís.',
    fuentes: [F.rgc], ayuda: 'Los premios de 500.000 guaraníes o más pagan 8 % sobre el total. Los más chicos no pagan. En general lo retiene quien entrega el premio.',
    campos: [din('m', 'Valor del premio', 20000000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el premio.'); const x = v.m >= 5e5 ? v.m * 0.08 : 0; return salida('Recibís', v.m - x, [['Premio', v.m], ['IRP (8 %)', 0 - x]], x ? `Te descuentan ${$f(x)} y recibís <strong>${$f(v.m - x)}</strong>.` : 'Por ser menor a 500.000 guaraníes no paga impuesto.'); },
    claves: [/premio|sorteo|loteria|quiniela|rifa/], desdeTexto: conM
  });

  T({
    id: 'idu-dividendos', prioridad: 23, titulo: 'IDU: impuesto al retirar ganancias', tituloCorto: 'IDU sobre dividendos', corto: '8 % si vivís en Paraguay, 15 % si no.',
    desc: 'Calculá cuánto se paga al repartir ganancias de una empresa y cuánto suman el IRE y el IDU juntos.',
    fuentes: [{ t: 'DNIT: Impuesto a los Dividendos y Utilidades', url: 'https://www.dnit.gov.py/web/portal-institucional/idu' }, F.ley6380], ayuda: 'La empresa paga primero 10 % de IRE sobre la ganancia. Al repartirla, el socio paga 8 % de IDU si es residente y 15 % si vive en el exterior.',
    campos: [din('g', 'Ganancia de la empresa, antes de impuestos', 200000000), pct('r', 'Parte que se reparte', 100), op('s', 'El socio vive', '8', [['8', 'En Paraguay'], ['15', 'En el exterior']])],
    calcular(v) {
      if (!(v.g > 0)) return error('Escribí la ganancia.'); const i = v.g * 0.1, d = (v.g - i) * Math.min(100, pos(v.r)) / 100, x = d * v.s / 100;
      return salida('El socio recibe', d - x, [['IRE de la empresa (10 %)', i], ['Se reparte', d], [`IDU (${v.s} %)`, 0 - x], ['Queda en la empresa', v.g - i - d], ['Impuestos sobre la ganancia', (i + x) / v.g * 100, 'pct']], `De ${$f(v.g)} de ganancia se pagan ${$f(i + x)} de impuestos y el socio recibe <strong>${$f(d - x)}</strong>.`);
    },
    claves: [/\bidu\b|dividendo|retirar ganancia|utilidades/], desdeTexto: h => ({ g: primero(h) })
  });

  T({
    id: 'recargo-por-atraso', prioridad: 17, titulo: 'Interés por pagar tarde a la DNIT', tituloCorto: 'Interés por atraso', corto: '1,5 % por cada mes.',
    desc: 'Si te atrasaste con un impuesto, estimá cuánto interés se suma hasta el día en que pagues.',
    fuentes: [F.vence, F.ley6380], ayuda: 'Se cobra 1,5 % por mes o parte de mes. Aparte hay una multa por mora que crece con el atraso y no está en esta cuenta: el monto final sale en el sistema Marangatu.',
    campos: [din('m', 'Impuesto que debés', 3000000), dt('v', 'Fecha de vencimiento', '2026-10-15'), dt('p', 'Fecha en que vas a pagar', '2027-01-15')],
    calcular(v) {
      const a = parse(v.v), b = parse(v.p); if (!(v.m > 0) || !a || !b) return error('Completá los datos.'); if (b <= a) return salida('Interés', 0, [], 'Pagando hasta el vencimiento no hay interés.');
      const k = Math.ceil(dias(a, b) / 30.44 - 0.03), i = v.m * D.mora / 100 * k;
      return salida('Interés estimado', i, [['Días de atraso', dias(a, b), 'num'], ['Meses que se cuentan', k, 'num'], ['Total, sin la multa', v.m + i]], `Se suman cerca de <strong>${$f(i)}</strong>, más la multa por mora.`);
    },
    claves: [/atras|mora\b|interes.*dnit|pagar tarde/], desdeTexto: conM
  });

  T({
    id: 'facilidades-de-pago', prioridad: 22, titulo: 'Pagar una deuda de impuestos en cuotas', tituloCorto: 'Deuda con la DNIT en cuotas', corto: 'Interés de 1,4 % por mes.',
    desc: 'Calculá la cuota de un fraccionamiento con la DNIT y cuánto pagás de más por financiar la deuda.',
    fuentes: [{ t: 'Decreto 6478/2026: facilidades de pago', url: 'https://impuestospy.com/impuestos/decreto-n-6478-2026/' }], ayuda: 'Desde el 1 de setiembre de 2026 la financiación cuesta 1,4 % por mes. Acá se calcula con cuota fija. La entrega inicial y la cantidad de cuotas dependen del impuesto y del monto.',
    campos: [din('m', 'Deuda', 10000000), pct('e', 'Entrega inicial', 20), num('k', 'Cuotas', 12, 'cuotas')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá la deuda y las cuotas.'); const e = v.m * Math.min(100, pos(v.e)) / 100, c = pago(v.m - e, D.facilidades / 100, k); return salida('Cuota por mes', c, [['Entrega inicial', e], ['Interés total', c * k + e - v.m], ['Total a pagar', c * k + e]], `Pagás ${$f(e)} al empezar y <strong>${$f(c)}</strong> por mes.`); },
    claves: [/(facilidad|fraccion|cuotas).*(dnit|impuesto|deuda)/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'impuesto-inmobiliario', prioridad: 14, titulo: 'Impuesto inmobiliario en Paraguay', tituloCorto: 'Impuesto inmobiliario', corto: '1 % del valor fiscal por año.',
    desc: 'Calculá cuánto pagás por año a tu municipio por tu casa o terreno, con el descuento si pagás temprano.',
    fuentes: [{ t: 'ABC Color: cómo calcular el impuesto inmobiliario', url: 'https://www.abc.com.py/nacionales/2026/01/09/asuncion-como-calcular-mi-impuesto-inmobiliario-con-el-nuevo-valor-impositivo/' }], ayuda: 'Es 1 % del valor fiscal, que no es el precio de mercado sino uno más bajo que figura en tu boleta. Los municipios suman tasas, como recolección y barrido. Muchos dan un descuento por pago al contado en los primeros meses: en 2026 Asunción daba 10 % en enero. Consultá el de este año.',
    campos: [din('m', 'Valor fiscal', 150000000), pct('d', 'Descuento por pagar al contado', 10), din('t', 'Tasas municipales del año', 300000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el valor fiscal.'); const x = v.m * 0.01, d = x * pos(v.d) / 100; return salida('A pagar', x - d + pos(v.t), [['Impuesto (1 %)', x], ['Descuento', 0 - d], ['Tasas', pos(v.t)]], `Pagás <strong>${$f(x - d + pos(v.t))}</strong> por el año.`); },
    claves: [/inmobiliario|impuesto.*(casa|terreno|municipal)/], desdeTexto: conM
  });

  const patente = (valor, anio, hoy) => { const a = Math.min(10, pos(hoy - anio)), k = 1 - 0.05 * a; return { a, k, x: Math.min(D.sm, Math.max(D.jornal * 0.4, valor * 0.003 * k)) }; };
  T({
    id: 'patente-rodados', prioridad: 12, titulo: 'Calculadora de patente de rodados', tituloCorto: 'Patente del auto', corto: 'Igual en todos los municipios desde 2026.',
    desc: 'Calculá la patente de tu auto o moto con la regla nacional: 0,3 % del valor, menos un descuento por cada año de uso.',
    fuentes: [F.patente], ayuda: `Desde 2026 la Ley 7459/2025 fija la misma cuenta para todo el país: 0,3 % del valor que publica la Agencia Nacional de Tránsito, con 5 % menos por cada año de antigüedad, hasta 10 años. Lo mínimo son 0,4 jornales (${$f(D.jornal * 0.4)}) y lo máximo, un salario mínimo. Poné el valor de la tabla oficial, no el de venta.`,
    campos: [din('m', 'Valor del vehículo en la tabla', 120000000), num('a', 'Año del modelo', 2019), num('h', 'Año que pagás', 2027), pct('d', 'Descuento por pagar temprano', 0, 'Algunos municipios lo dan en enero.')],
    calcular(v) { if (!(v.m > 0 && v.a > 1900 && v.h > 1900)) return error('Completá el valor y el año.'); const r = patente(v.m, v.a, v.h), x = r.x * (1 - pos(v.d) / 100); return salida('Patente del año', x, [['0,3 % del valor', v.m * 0.003], ['Años de antigüedad que cuentan', r.a, 'num'], ['Reducción', (1 - r.k) * 100, 'pct']], [`Pagás <strong>${$f(x)}</strong>.`, r.x === D.sm ? 'Llegaste al máximo, que es un salario mínimo.' : r.x === D.jornal * 0.4 ? 'Es el monto mínimo.' : '']); },
    claves: [/patente|habilitacion.*(auto|vehic)/], desdeTexto: conM
  });
  U.patente = patente;

  T({
    id: 'compras-del-exterior', prioridad: 18, titulo: 'Impuestos por compras en Amazon, Shein o Temu', tituloCorto: 'Compras del exterior', corto: 'Precio final con flete e impuestos.',
    desc: 'Estimá cuánto terminás pagando en guaraníes por una compra del exterior: producto, flete, IVA y arancel.',
    fuentes: [F_COMPRA, { t: 'DNIT: remesa expresa', url: 'https://www.dnit.gov.py/en/web/portal-institucional/remesa-expresa' }], ayuda: 'Es una estimación. Hasta 100 dólares no se paga arancel. Entre 100 y 1.000 se suma el arancel del producto, que cambia según qué sea. Por encima de 1.000 rige la importación común. El IVA es de 10 %. Tu courier te dice el monto exacto y cuánto cobra por el trámite.',
    campos: [num('p', 'Precio del producto', 80, 'US$'), num('f', 'Flete y courier', 20, 'US$'), pct('a', 'Arancel, si pasa de 100 dólares', 15), pct('i', 'IVA', 10), num('t', 'Cotización del dólar', D.dolar.venta, 'Gs')],
    calcular(v) {
      if (!(v.p > 0 && v.t > 0)) return error('Completá el precio y la cotización.'); const b = v.p + pos(v.f), a = v.p > 100 ? b * pos(v.a) / 100 : 0, i = (b + a) * pos(v.i) / 100, t = b + a + i;
      return salida('Costo final', t * v.t, [['En dólares', us(t), 'texto'], ['Producto y flete', b * v.t], ['Arancel', a * v.t], ['IVA', i * v.t], ['Más caro que el precio publicado', (t / v.p - 1) * 100, 'pct']], [`Terminás pagando cerca de <strong>${$f(t * v.t)}</strong>.`, v.p > 1000 ? 'Pasa de 1.000 dólares: necesitás un despachante y la cuenta puede cambiar.' : '']);
    },
    claves: [/amazon|shein|temu|aliexpress|exterior|courier|aduana/], desdeTexto: h => ({ p: primero(h) })
  });
})();
