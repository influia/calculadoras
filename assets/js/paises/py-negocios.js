/* Paraguay: RESIMPLE, IRE y ventas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, F, entero, pos, irpAnual, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'negocios' }, d));
  const F_TARJ = { t: 'ABC Color: comisiones de tarjetas desde julio de 2026', url: 'https://www.abc.com.py/economia/2026/07/01/guia-para-entender-la-baja-de-comisiones-en-tarjetas-como-te-afecta-el-cambio-que-rige-desde-hoy/' };
  const cuotaRes = a => { const f = D.resimple.find(([h]) => a <= h); return f && f[1]; };
  const simple = (a, g) => { const real = pos(a - g), pres = a * 0.3; return { real, pres, imp: Math.min(real, pres) * 0.1 }; };

  T({
    id: 'resimple', prioridad: 8, titulo: 'Calculadora de RESIMPLE', tituloCorto: 'RESIMPLE', corto: 'Cuota fija para ventas de hasta 80 millones.',
    desc: 'Mirá cuánto pagás de RESIMPLE por mes según lo que vendés en el año y cuánto margen te queda antes del tope.',
    fuentes: [F.ley6380, F.ire], ayuda: 'Es para negocios unipersonales que venden hasta 80 millones de guaraníes por año. Se paga una cuota fija de 20.000 a 80.000 por mes, en marzo, junio, setiembre y diciembre, y se declara en febrero. No se cobra ni se paga IVA por las ventas.',
    campos: [din('v', 'Ventas por mes, en promedio', 4500000)],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribí tus ventas.'); const a = v.v * 12, c = cuotaRes(a);
      if (!c) return salida('RESIMPLE', 'No podés estar', [['Ventas del año', $f(a), 'texto'], ['Tope', $f(80e6), 'texto'], ['Máximo por mes', $f(80e6 / 12), 'texto']], 'Pasás los 80 millones por año. Mirá el <strong>IRE SIMPLE</strong>.', { f: 'texto' });
      return salida('Cuota por mes', c, [['Ventas del año', a], ['Pago de cada trimestre', c * 3], ['En el año', c * 12], ['Margen hasta los 80 millones', 80e6 - a], ['Sobre tus ventas', c * 12 / a * 100, 'pct']], `Pagás <strong>${$f(c)}</strong> por mes: ${$f(c * 3)} cada tres meses.`);
    },
    claves: [/resimple|monotribut|negocio chico|despensa/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'ire-simple', prioridad: 10, titulo: 'Calculadora de IRE SIMPLE', tituloCorto: 'IRE SIMPLE', corto: '10 % sobre la ganancia o el 30 % de las ventas.',
    desc: 'Calculá el impuesto del año de un negocio que vende hasta 2.000 millones, y si vas a tener que pagar anticipos.',
    fuentes: [F.ire, F.ley6380], ayuda: 'Se paga 10 % sobre lo que sea menor: tu ganancia real (ventas menos gastos con factura) o 30 % de las ventas. Nunca pasa de 3 % de lo que vendés. Se declara en marzo. Si el impuesto pasa los 10 millones, al año siguiente pagás cuatro anticipos en abril, junio, agosto y octubre.',
    campos: [din('v', 'Ventas del año, sin IVA', 400000000), din('g', 'Costos y gastos con factura, sin IVA', 300000000)],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribí tus ventas.'); const r = simple(v.v, pos(v.g));
      return salida('IRE del año', r.imp, [['Ganancia real', r.real], ['30 % de las ventas', r.pres], ['Sobre tus ventas', r.imp / v.v * 100, 'pct'], r.imp > 10e6 && ['Cada anticipo del año siguiente', r.imp / 4]], [`Pagás <strong>${$f(r.imp)}</strong>, con ${r.real <= r.pres ? 'tu ganancia real' : 'el 30 % de las ventas'}, que da menos.`, v.v > D.simpleTope ? 'Con más de 2.000 millones de ventas pasás al IRE general.' : '']);
    },
    claves: [/ire simple|\bire\b/], desdeTexto: h => ({ v: h.montos[0], g: h.montos[1] })
  });

  T({
    id: 'que-regimen-conviene', prioridad: 9, titulo: 'RESIMPLE, IRE SIMPLE o general: qué te conviene', tituloCorto: 'Qué régimen conviene', corto: 'Lo que pagás en cada uno.',
    desc: 'Compará los tres regímenes del Impuesto a la Renta Empresarial con tus ventas y tus gastos del año.',
    fuentes: [F.ire, F.ley6380], ayuda: 'Compara solo el impuesto a la renta. En SIMPLE y en el general además cobrás IVA y descontás el de tus compras. No todas las actividades pueden estar en RESIMPLE, y los servicios profesionales pagan IRP.',
    campos: [din('v', 'Ventas del año, sin IVA', 75000000), din('g', 'Costos y gastos con factura, sin IVA', 45000000)],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribí tus ventas.'); const c = cuotaRes(v.v), L = [['RESIMPLE', c ? c * 12 : null], ['IRE SIMPLE', v.v <= D.simpleTope ? simple(v.v, pos(v.g)).imp : null], ['IRE general', pos(v.v - pos(v.g)) * 0.1]], b = L.filter(x => x[1] != null).sort((x, y) => x[1] - y[1])[0];
      return salida('Pagás menos en', b[0], L.map(([l, x]) => [l, x == null ? 'Pasás el tope' : $f(x) + ' por año', 'texto']), [`Con estos números conviene <strong>${b[0]}</strong>: ${$f(b[1])} en el año.`, c ? 'Si tus clientes son empresas que necesitan descontar IVA, puede servirte más el SIMPLE.' : ''], { f: 'texto' });
    },
    claves: [/(que|cual).*regimen|resimple.* o /], desdeTexto: h => ({ v: h.montos[0], g: h.montos[1] })
  });

  T({
    id: 'ire-general', prioridad: 20, titulo: 'IRE general: impuesto de una empresa', tituloCorto: 'IRE general', corto: '10 % de la ganancia.',
    desc: 'Calculá el impuesto a la renta de una sociedad en Paraguay y lo que queda para repartir después del IDU.',
    fuentes: [F.ley6380], ayuda: 'La tasa es 10 % sobre la ganancia neta. Al repartir lo que queda, los socios residentes pagan 8 % más de IDU. Los gastos tienen que estar documentados y relacionados con el negocio.',
    campos: [din('v', 'Ingresos del año', 3000000000), din('g', 'Costos y gastos deducibles', 2500000000), din('p', 'Anticipos y retenciones ya pagados', 0)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí los ingresos.'); const u = v.v - pos(v.g), i = pos(u) * 0.1, x = i - pos(v.p); return salida(x >= 0 ? 'IRE a pagar' : 'Saldo a favor', Math.abs(x), [['Ganancia', u], ['IRE (10 %)', i], ['Queda para repartir', pos(u) - i], ['IDU si se reparte todo (8 %)', (pos(u) - i) * 0.08]], u > 0 ? `De ${$f(u)} de ganancia, el IRE se lleva <strong>${$f(i)}</strong>.` : 'Sin ganancia no hay IRE.'); },
    claves: [/ire general|impuesto.*(empresa|sociedad)/], desdeTexto: h => ({ v: h.montos[0], g: h.montos[1] })
  });

  T({
    id: 'precio-de-venta', prioridad: 13, titulo: 'Precio de venta con IVA y comisión', tituloCorto: 'Precio de venta', corto: 'Para que te quede la ganancia que querés.',
    desc: 'Calculá a cuánto vender para que, después del IVA y la comisión de la tarjeta, te quede el margen que buscás.',
    fuentes: [F_TARJ, F.iva], ayuda: 'El margen se mide sobre el precio sin IVA. La comisión se cobra sobre el precio final. Si estás en RESIMPLE elegí "No": no agregás IVA.',
    campos: [din('c', 'Costo del producto, sin IVA', 50000), pct('m', 'Margen que querés', 30), pct('t', 'Comisión de la tarjeta', 3), op('i', 'IVA', '10', [['10', '10 %'], ['5', '5 %'], ['0', 'No cobro IVA']])],
    calcular(v) {
      if (!(v.c > 0)) return error('Escribí el costo.'); const i = 1 + v.i / 100, q = 1 - pos(v.m) / 100 - pos(v.t) / 100 * i; if (q <= 0) return error('Ese margen no es posible: sumado a la comisión pasa del 100 %.');
      const neto = v.c / q, p = neto * i;
      return salida('Precio de venta', p, [['Precio sin IVA', neto], i > 1 && ['IVA', p - neto], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda', neto * pos(v.m) / 100], ['Recargo sobre el costo', (neto / v.c - 1) * 100, 'pct']], `Vendé a <strong>${$f(p)}</strong> para ganar ${$f(neto * pos(v.m) / 100)} por unidad.`);
    },
    claves: [/precio de venta|a cuanto (vender|vendo)|margen/], desdeTexto: h => ({ c: primero(h), m: h.pct })
  });

  T({
    id: 'comision-tarjetas', prioridad: 14, titulo: 'Comisión por cobrar con tarjeta', corto: 'Hasta 3 % en crédito y 2 % en débito.',
    desc: 'Mirá cuánto te llega de cada venta con tarjeta y si la comisión que te cobran respeta el tope vigente.',
    fuentes: [F_TARJ], ayuda: 'Desde el 1 de julio de 2026 el comercio paga como máximo 3 % en crédito y 2 % en débito. Sobre la comisión se suma 10 % de IVA. Usá la comisión de tu contrato.',
    campos: [din('v', 'Venta', 200000), op('t', 'Tarjeta', '3', [['3', 'Crédito'], ['2', 'Débito']]), pct('c', 'Comisión que te cobran, sin IVA', 3), num('k', 'Ventas iguales por mes', 100, 'ventas')],
    calcular(v) { if (!(v.v > 0)) return error('Escribí la venta.'); const c = v.v * pos(v.c) / 100, i = c * 0.1; return salida('Te llega', v.v - c - i, [['Comisión', 0 - c], ['IVA de la comisión', 0 - i], ['Costo por mes', (c + i) * pos(v.k)], ['Tope de la comisión', +v.t, 'pct']], [`De ${$f(v.v)} te llegan <strong>${$f(v.v - c - i)}</strong>.`, v.c > +v.t ? `Te cobran más que el tope de ${v.t} %: reclamá a tu procesadora.` : '']); },
    claves: [/comision.*(tarjeta|pos|debito|credito)|\bpos\b/], desdeTexto: h => ({ v: primero(h), c: h.pct })
  });

  const servicios = (x, g) => { const a = x * 12; return irpAnual(a, g * 12) / 12; };
  T({
    id: 'tarifa-freelance', prioridad: 15, titulo: 'Cuánto cobrar la hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Para llegar a lo que querés ganar.',
    desc: 'Decinos cuánto querés ganar limpio por mes y calculamos tu tarifa por hora con IRP, aporte al IPS, gastos y vacaciones.',
    fuentes: [F.irp, F.ley6380], ayuda: 'A tu tarifa se le agrega 10 % de IVA, que va a la DNIT. El aporte voluntario al IPS es de 13 % del salario mínimo, si elegís pagarlo. El IRP se calcula restando los gastos con factura.',
    campos: [din('q', 'Cuánto querés ganar limpio por mes', 6000000), num('h', 'Horas que facturás por semana', 25, 'horas'), num('s', 'Semanas sin trabajar al año', 5, 'semanas'), din('g', 'Gastos del trabajo por mes', 800000), din('f', 'Otros gastos con factura por mes', 2000000), siNo('i', '¿Pagás el aporte voluntario al IPS?')],
    calcular(v) {
      const hs = pos(v.h) * (52 - pos(v.s)) / 12; if (!(v.q > 0 && hs > 0)) return error('Completá cuánto querés ganar y tus horas.');
      const ap = v.i === 'si' ? D.sm * 0.13 : 0, obj = v.q + pos(v.g) + ap, imp = x => servicios(x, pos(v.g) + pos(v.f)); let a = obj, b = obj * 1.5; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (m - imp(m) < obj) a = m; else b = m; }
      return salida('Tarifa por hora, sin IVA', b / hs, [['Con IVA', b / hs * 1.1], ['Facturación por mes, sin IVA', b], ['Gastos del trabajo', 0 - pos(v.g)], ap && ['Aporte al IPS', 0 - ap], ['IRP, por mes', 0 - imp(b)], ['Horas facturables por mes', hs, 'num']], `Cobrá al menos <strong>${$f(b / hs)}</strong> más IVA por hora.`);
    },
    claves: [/freelance|tarifa|cobrar.*hora|independiente/], desdeTexto: h => ({ q: primero(h) })
  });

  T({
    id: 'sueldo-o-factura', prioridad: 16, titulo: 'Sueldo con IPS o facturar: qué te conviene', tituloCorto: 'Sueldo o factura', corto: 'Lo que te queda en el año con cada uno.',
    desc: 'Compará una oferta en relación de dependencia con otra en la que facturás, contando aguinaldo, IPS, IRP y contador.',
    fuentes: [F.ips, F.irp], ayuda: 'Al sueldo se le resta 9 % de IPS y se le suma el aguinaldo. A la factura se le restan el contador y el IRP. No le pone precio al despido, las vacaciones ni al seguro médico.',
    campos: [din('s', 'Sueldo ofrecido, bruto', 6000000), din('f', 'Factura mensual ofrecida, sin IVA', 7000000), din('g', 'Gastos con factura por mes', 2500000), din('c', 'Contador por mes', 200000)],
    calcular(v) {
      if (!(v.s > 0 && v.f > 0)) return error('Completá las dos ofertas.'); const ga = pos(v.g) * 12, i1 = irpAnual(v.s * 12, v.s * 12 * 0.09 + ga), i2 = irpAnual(v.f * 12, ga + pos(v.c) * 12), a = v.s * 0.91 * 12 + v.s - i1, b = (v.f - pos(v.c)) * 12 - i2, d = b - a;
      return salida(d >= 0 ? 'Facturando te queda más' : 'Con sueldo te queda más', Math.abs(d), [['Con sueldo, en el año', a], ['Facturando, en el año', b], ['IRP con sueldo', i1], ['IRP facturando', i2], ['Para empatar, facturá por mes', v.f - d / 12]], [`En el año te quedan <strong>${$f(Math.abs(d))}</strong> más ${d >= 0 ? 'facturando' : 'con sueldo'}.`, 'Con sueldo además tenés IPS, vacaciones, preaviso e indemnización. Si cumplís horario y recibís órdenes, puede ser un trabajo en dependencia aunque factures.']);
    },
    claves: [/(sueldo|dependencia|empleo).*factur|factur.*(sueldo|dependencia)/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  T({
    id: 'cuanto-tengo-que-vender', prioridad: 17, titulo: 'Cuánto tenés que vender para cubrir los gastos', tituloCorto: 'Punto de equilibrio', corto: 'Alquiler, sueldos e impuestos incluidos.',
    desc: 'Calculá cuánto tiene que vender tu negocio por mes y por día para no perder plata, contando el sueldo de tus empleados con IPS.',
    fuentes: [F.ips, F.ire], ayuda: 'Los sueldos se cuentan con 16,5 % de IPS y la parte del aguinaldo. El margen es lo que te queda de cada venta después de pagar la mercadería. Los días abiertos por mes son 26.',
    campos: [din('a', 'Alquiler y servicios por mes', 3500000), din('s', 'Sueldos brutos por mes', 6088000), din('o', 'Otros gastos fijos', 800000), din('y', 'Lo que querés ganar vos', 4000000), pct('m', 'Margen sobre las ventas', 35)],
    calcular(v) {
      const m = pos(v.m) / 100; if (!m) return error('Poné tu margen.'); const s = pos(v.s) * (1.165 + 1 / 12), g = pos(v.a) + s + pos(v.o), t = (g + pos(v.y)) / m;
      return salida('Ventas por mes', t, [['Por día (26 días)', t / 26], ['Para cubrir solo los gastos', g / m], ['Sueldos con IPS y aguinaldo', s], ['Gastos fijos en total', g]], `Tenés que vender <strong>${$f(t)}</strong> por mes, unos ${$f(t / 26)} por día. Por debajo de ${$f(g / m)} perdés plata.`);
    },
    claves: [/punto de equilibrio|cuanto (tengo que )?vender/]
  });

  T({
    id: 'ganancia-bolt-uber', prioridad: 18, titulo: 'Cuánto te queda manejando Bolt o Uber', tituloCorto: 'Ganancia con Bolt o Uber', corto: 'Nafta, comisión y desgaste del auto.',
    desc: 'Calculá cuánto ganás de verdad por hora manejando con aplicaciones, después de nafta, comisión y uso del auto.',
    fuentes: [F.combustible], ayuda: `La nafta viene con el precio de Petropar de diciembre de 2026 (${$f(D.combustible.o93[1])} la de 93). La comisión y el desgaste son referencias: poné los tuyos. El desgaste cubre mantenimiento, cubiertas, seguro y pérdida de valor.`,
    campos: [din('b', 'Lo que pagan los pasajeros por mes', 9000000), pct('c', 'Comisión de la aplicación', 20), num('km', 'Kilómetros por mes', 3500, 'km'), num('r', 'Consumo cada 100 km', 8, 'litros'), din('d', 'Desgaste por kilómetro', 500), num('h', 'Horas por mes', 200, 'horas')],
    calcular(v) {
      if (!(v.b > 0 && v.h > 0)) return error('Completá ingresos y horas.'); const c = v.b * pos(v.c) / 100, nf = pos(v.km) * pos(v.r) / 100 * D.combustible.o93[1], d = pos(v.km) * pos(v.d), g = v.b - c - nf - d;
      return salida('Te queda por mes', g, [['Comisión', 0 - c], ['Nafta', 0 - nf], ['Desgaste del auto', 0 - d], ['Por hora', g / v.h], ['Hora del salario mínimo', D.sm / 240]], `Te quedan <strong>${$f(g)}</strong>, unos ${$f(g / v.h)} por hora.`, g > 0 ? { barra: [['Te queda', g, COR.a], ['Comisión', c, COR.b], ['Nafta', nf, COR.c], ['Desgaste', d, COR.d]] } : {});
    },
    claves: [/uber|\bbolt\b|pedidos ?ya|repartidor|delivery|manej.*aplicacion/], desdeTexto: h => ({ b: primero(h) })
  });

  T({
    id: 'vender-en-cuotas', prioridad: 21, titulo: 'Vender en cuotas sin perder plata', tituloCorto: 'Vender en cuotas', corto: 'Qué cuota poner y qué tasa cobrás.',
    desc: 'Si vendés a plazos con tu propia financiación, calculá la cuota y fijate si la tasa pasa el tope legal.',
    fuentes: [F.usura], ayuda: `El recargo que ponés se transforma en una tasa anual. El tope para préstamos en guaraníes en diciembre de 2026 es ${n(D.usura.prestamo)} % por año: por encima se considera usura. A los intereses se les suma IVA.`,
    campos: [din('p', 'Precio al contado', 2000000), din('e', 'Entrega inicial', 200000), num('k', 'Cuotas', 12, 'cuotas'), pct('t', 'Interés por año', 24), pct('i', 'Clientes que no terminan de pagar', 5)],
    calcular(v) {
      const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && k && m > 0)) return error('Completá precio, entrega y cuotas.'); const i = U.mensual(pos(v.t)) * 1.1, c = U.pago(m, i, k), t = c * k + pos(v.e), cobras = c * k * (1 - pos(v.i) / 100) + pos(v.e);
      return salida('Cuota', c, [['Precio en cuotas', t], ['Recargo total', t - v.p], ['Lo que cobrás si algunos no pagan', cobras], ['Diferencia con el contado', cobras - v.p], ['Tope legal', D.usura.prestamo, 'pct']], [`Cobrá ${k} cuotas de <strong>${$f(c)}</strong>.`, v.t > D.usura.prestamo ? 'Esa tasa pasa el tope legal.' : '', cobras < v.p ? 'Con esos clientes que no pagan, te conviene más vender al contado.' : '']);
    },
    claves: [/vend.*(cuotas|plazo|fiado)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });
})();
