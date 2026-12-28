/* Uruguay: monotributo, unipersonales y ventas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, FAM, unipersonal, franjas, liquido, aportes, vacacional, error, salida, R, din, pct, num, op, siNo, famCampo, COR, primero, notaBPC } = U;
  const T = d => R(Object.assign({ cat: 'negocios' }, d));
  const F_MONO = { t: 'BPS: monotributo', url: 'https://www.bps.gub.uy/bps/valores.jsp;65;0;2;9;5;1;0' }, F_COMP = { t: 'Calculame: literal E y monotributo', url: 'https://calculame.uy/literal-e-vs-monotributo-en-uruguay' };
  const F_IRAE = { t: 'DGI: IRAE ficto', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/modificaciones-impuesto-renta-actividades-economicas-irae' };
  const TOPE_MONO = 1175537, TOPE_E = 1959229; // 183.000 y 305.000 UI, valores que rigen en 2026
  const ETAPA = [['a1', 'Primeros 12 meses'], ['a2', 'Meses 13 a 24'], ['a3', 'Más de 2 años']];
  const catCampo = () => op('cat', 'Categoría de sueldo ficto', '1', D.categorias.map((b, i) => [String(i + 1), `${i + 1}ª (${$f(b * D.bfc)})`]), 'Casi todos empiezan en la primera. Una mayor suma para tu jubilación.');
  const minE = (mes, cfe, etapa) => { const q = D.literalE * { a1: 0.25, a2: 0.5, a3: 1 }[etapa]; return cfe ? Math.min(q, mes * 0.033) : q; };

  T({
    id: 'aportes-unipersonal', prioridad: 10, titulo: 'Aportes al BPS de una unipersonal', corto: 'Por categoría y con tu cobertura de salud.',
    desc: 'Mirá cuánto se paga por mes al BPS por una empresa unipersonal sin empleados, según la categoría y tu familia.',
    fuentes: [F.valores, F.fonasa], ayuda: `Se aporta sobre un sueldo ficto que elegís, medido en BFC (${$f(D.bfc)}). Sobre ese ficto se paga 22,6 % y se le suma la salud: entre 9,5 % y 13 % de 6,5 BPC. Si ya tenés FONASA por otro trabajo, la parte de salud es mucho menor.`,
    campos: [catCampo(), famCampo(), siNo('otro', '¿Ya tenés FONASA por otro trabajo?')],
    calcular(v) {
      const r = unipersonal(+v.cat, v.fam, v.otro === 'si');
      return salida('Pago por mes', r.total, [['Sueldo ficto', r.ficto], ['Aporte jubilatorio y fondos', r.aporte], ['Salud', r.salud], ['Por año', r.total * 12]], `Pagarías <strong>${$f(r.total)}</strong> por mes al BPS. Es fijo: no depende de cuánto factures.`, { barra: [['Jubilación', r.aporte, COR.a], ['Salud', r.salud, COR.c]] });
    },
    claves: [/(aporte|bps).*unipersonal|unipersonal/]
  });

  T({
    id: 'monotributo', prioridad: 9, titulo: 'Calculadora de monotributo Uruguay', corto: 'Cuota por antigüedad y tope de ventas.',
    desc: 'Mirá cuánto pagás de monotributo por mes en 2026, con o sin cobertura de salud, y si tus ventas entran en el tope.',
    fuentes: [F_MONO, F_COMP], ayuda: `Para unipersonales chicas que venden a consumidor final. La cuota es más baja los dos primeros años. El tope de ventas es de 183.000 UI por año (${$f(TOPE_MONO)}) y podés tener un solo empleado. La cuota junta BPS e impuestos. Valores de 2026, sin empleados.`,
    campos: [op('e', 'Tiempo desde el inicio', 'a1', ETAPA), op('s', 'Cobertura de salud', '1', [['0', 'Sin salud'], ['1', 'Sin hijos'], ['2', 'Con hijos']]), din('v', 'Ventas por mes', 60000)],
    calcular(v) {
      const q = D.mono[v.e][+v.s], a = pos(v.v) * 12;
      return salida('Cuota por mes', q, [['Ventas del año', a], ['Tope de ventas', TOPE_MONO], ['Margen hasta el tope', TOPE_MONO - a], ['Cuota sobre las ventas', v.v > 0 ? q / v.v * 100 : 0, 'pct'], ['Con más de 2 años', D.mono.a3[+v.s]]], [`Pagás <strong>${$f(q)}</strong> por mes.`, a > TOPE_MONO ? 'Tus ventas superan el tope: mirá el literal E.' : `Podés vender hasta ${$f(TOPE_MONO / 12)} por mes en promedio.`]);
    },
    claves: [/monotribut/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'literal-e', prioridad: 13, titulo: 'Literal E: IVA mínimo', corto: 'Cuota de DGI y aportes al BPS.',
    desc: 'Calculá lo que paga por mes una pequeña empresa literal E: el IVA mínimo de la DGI más los aportes al BPS.',
    fuentes: [F_COMP, F.valores], ayuda: `Es para empresas que venden hasta 305.000 UI por año (${$f(TOPE_E)}). El IVA mínimo es de ${$f(D.literalE)} por mes en 2026: el primer año se paga 25 % y el segundo, 50 %. Si facturás todo con comprobantes electrónicos pagás 3,3 % de las ventas cuando es menos.`,
    campos: [din('v', 'Ventas por mes', 120000), op('e', 'Tiempo desde el inicio', 'a3', ETAPA), siNo('cfe', '¿Facturás todo electrónico?', 'si'), famCampo(), siNo('otro', '¿Ya tenés FONASA por otro trabajo?')],
    calcular(v) {
      const i = minE(pos(v.v), v.cfe === 'si', v.e), b = unipersonal(1, v.fam, v.otro === 'si').total, a = pos(v.v) * 12;
      return salida('Total por mes', i + b, [['DGI: IVA mínimo', i], ['BPS: primera categoría', b], ['Ventas del año', a], ['Tope de ventas', TOPE_E], v.v > 0 && ['Pagos sobre las ventas', (i + b) / v.v * 100, 'pct']], [`Pagarías cerca de <strong>${$f(i + b)}</strong> por mes, sin empleados.`, a > TOPE_E ? 'Tus ventas superan el tope: pasás al régimen general.' : '', 'En literal E no se cobra IVA aparte y quien te compra no lo puede descontar.']);
    },
    claves: [/literal e|iva minimo|pequena empresa/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'que-regimen-conviene', prioridad: 15, titulo: 'Monotributo, literal E o régimen general', corto: 'Qué pagás en cada uno con tus ventas.',
    desc: 'Compará cuánto pagarías por mes en monotributo, en literal E y en el régimen general, según lo que vendés y comprás.',
    fuentes: [F_COMP, F_IRAE, F.valores], ayuda: 'Compara una unipersonal sin empleados que vende productos a consumidor final, con más de dos años de actividad. En el régimen general suma BPS, IVA de ventas menos IVA de compras e IRAE ficto. No todos los rubros pueden elegir: los profesionales universitarios no entran en monotributo ni en literal E.',
    campos: [din('v', 'Ventas por mes, lo que cobrás', 80000), din('c', 'Compras con factura por mes', 40000), famCampo()],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribí tus ventas.');
      const a = v.v * 12, h = v.fam === 'h' || v.fam === 'ch', c = v.fam === 'c' || v.fam === 'ch', b = unipersonal(1, v.fam).total;
      const m = a <= TOPE_MONO ? (c ? [7219, 7888] : D.mono.a3.slice(1))[h ? 1 : 0] : null, e = a <= TOPE_E ? minE(v.v, true, 'a3') + b : null;
      const neto = v.v / 1.22, iva = pos(neto * 0.22 - pos(v.c) / 1.22 * 0.22), irae = iraeFicto(neto * 12).imp / 12, g = b + iva + irae;
      const L = [['Monotributo', m], ['Literal E', e], ['Régimen general', g]].filter(x => x[1] != null).sort((p, q) => p[1] - q[1]);
      return salida('Pagás menos en', L[0][0], [['Monotributo', m == null ? 'Pasás el tope' : $f(m), 'texto'], ['Literal E', e == null ? 'Pasás el tope' : $f(e), 'texto'], ['Régimen general', $f(g), 'texto']], [`Con estas ventas, <strong>${L[0][0]}</strong> es lo más barato: ${$f(L[0][1])} por mes.`, 'El monotributo aporta a la jubilación por un sueldo más bajo. Mirá también si tus clientes necesitan descontar IVA.'], { f: 'texto' });
    },
    claves: [/(que|cual).*(regimen|conviene).*|monotributo.* o /], desdeTexto: h => ({ v: primero(h) })
  });

  /* IRAE ficto: % de las ventas que se toma como renta, por tramos de UI; sobre eso, 25 % */
  function iraeFicto(ventas) {
    const E = [[0, 12], [1e6, 14], [2e6, 48], [3e6, 60]];
    const renta = E.reduce((s, [d, t], i) => s + Math.max(0, Math.min(ventas, i + 1 < E.length ? E[i + 1][0] * D.ui : Infinity) - d * D.ui) * t / 100, 0);
    return { renta, imp: renta * 0.25 };
  }
  T({
    id: 'irae-ficto', prioridad: 25, titulo: 'IRAE ficto', corto: 'Impuesto a la renta sin contabilidad completa.',
    desc: 'Estimá el IRAE de una empresa chica que liquida en forma ficta, según sus ventas del año.',
    fuentes: [F_IRAE], ayuda: `El ficto supone una ganancia de 12 % de las ventas hasta 1.000.000 de UI (${$f(1e6 * D.ui)}) y 14 % en el tramo siguiente. Después sube mucho: 48 % y 60 %. Sobre esa ganancia se paga 25 %. Se pueden restar además algunos sueldos y aportes del dueño, que acá no se cuentan.`,
    campos: [din('v', 'Ventas del año, sin IVA', 4000000)],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribí tus ventas.'); const r = iraeFicto(v.v);
      return salida('IRAE del año', r.imp, [['Ganancia ficta', r.renta], ['IRAE sobre las ventas', r.imp / v.v * 100, 'pct'], ['Por mes', r.imp / 12]], [`Pagarías cerca de <strong>${$f(r.imp)}</strong> en el año.`, v.v > 2e6 * D.ui ? 'Con estas ventas suele convenir liquidar con contabilidad suficiente.' : 'Hay pagos mínimos por mes que se descuentan del total.']);
    },
    claves: [/\birae\b/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'iva-bimestral', prioridad: 17, titulo: 'IVA a pagar a la DGI', corto: 'IVA de ventas menos IVA de compras.',
    desc: 'Calculá el IVA del bimestre: lo que cobraste a tus clientes menos lo que pagaste en compras y gastos del negocio.',
    fuentes: [{ t: 'DGI', url: 'https://www.gub.uy/direccion-general-impositiva/' }], ayuda: 'Al IVA de tus ventas se le resta el IVA de las compras vinculadas al negocio, con factura a tu RUT. Los servicios personales suelen pagar por bimestre. Si las compras superan a las ventas, queda crédito para el período siguiente.',
    campos: [din('v', 'Ventas sin IVA del período', 240000), op('t', 'Tasa de tus ventas', '22', [['22', '22 %'], ['10', '10 %']]), din('c', 'Compras con IVA de 22 %, total pagado', 36600), din('c2', 'Compras con IVA de 10 %, total pagado', 0), din('r', 'IVA que te retuvieron', 0)],
    calcular(v) {
      const a = pos(v.v) * v.t / 100, b = pos(v.c) / 1.22 * 0.22 + pos(v.c2) / 1.1 * 0.1, x = a - b - pos(v.r);
      return salida(x >= 0 ? 'IVA a pagar' : 'Crédito a favor', Math.abs(x), [['IVA de tus ventas', a], ['IVA de tus compras', 0 - b], pos(v.r) && ['Retenciones', 0 - v.r]], x >= 0 ? `Tenés que pagar <strong>${$f(x)}</strong>. Ese dinero no es tuyo: separalo cuando cobrás.` : `Te quedan <strong>${$f(-x)}</strong> a favor para el próximo período.`);
    },
    claves: [/iva.*(dgi|bimestr|ventas|compras|pagar)/], desdeTexto: h => ({ v: primero(h) })
  });

  const irpfServ = x => { const a = x * 12, b = franjas(a * 0.7, D.irpf, 12), ap = unipersonal(1, 'n').total * 12; return { bps: ap / 12, irpf: Math.max(0, b - ap * (a <= 180 * D.bpc ? 0.14 : 0.08)) / 12 }; };
  T({
    id: 'tarifa-freelance', prioridad: 14, titulo: 'Cuánto cobrar la hora como freelance', corto: 'Para llegar al dinero que querés en la mano.',
    desc: 'Decinos cuánto querés ganar limpio por mes y calculamos tu tarifa por hora, con BPS, IRPF, gastos y vacaciones incluidos.',
    fuentes: [F.valores, F.irpf], ayuda: `Supone una unipersonal de servicios en primera categoría, sin familia a cargo, con 30 % de gastos fictos para IRPF. A lo que facturás se le agrega 22 % de IVA, que va a la DGI. ${notaBPC}`,
    campos: [din('q', 'Cuánto querés ganar limpio por mes', 70000), num('h', 'Horas que facturás por semana', 25, 'horas'), num('s', 'Semanas sin trabajar al año', 6, 'semanas'), din('g', 'Gastos fijos por mes', 6000, 'Contador, internet, programas…')],
    calcular(v) {
      const hs = pos(v.h) * (52 - pos(v.s)) / 12; if (!(v.q > 0 && hs > 0)) return error('Completá cuánto querés ganar y tus horas.');
      const obj = v.q + pos(v.g), deja = x => { const r = irpfServ(x); return x - r.bps - r.irpf; }; let a = obj, b = obj * 3 + 20000; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (deja(m) < obj) a = m; else b = m; }
      const r = irpfServ(b);
      return salida('Tarifa por hora, sin IVA', b / hs, [['Con IVA', b / hs * 1.22], ['Facturación por mes', b], ['BPS', 0 - r.bps], ['IRPF', 0 - r.irpf], ['Gastos', 0 - pos(v.g)], ['Horas facturables por mes', hs, 'num']], `Cobrá al menos <strong>${$f(b / hs)}</strong> más IVA por hora.`);
    },
    claves: [/freelance|tarifa|cobrar.*hora/], desdeTexto: h => ({ q: primero(h) })
  });

  T({
    id: 'dependiente-o-factura', prioridad: 16, titulo: 'Sueldo o factura: qué te conviene', corto: 'Comparar un empleo con facturar por tu cuenta.',
    desc: 'Compará lo que te queda en el año con un sueldo nominal y con un pago mensual facturado, contando aguinaldo y salario vacacional.',
    fuentes: [F.valores, F.irpf], ayuda: `Al sueldo le suma aguinaldo y salario vacacional. A la factura le resta BPS de primera categoría, IRPF con 30 % de gastos fictos y contador. No le pone precio al despido, al seguro de paro ni a la licencia. ${notaBPC}`,
    campos: [din('s', 'Sueldo nominal ofrecido', 80000), din('f', 'Factura mensual ofrecida, sin IVA', 110000), din('c', 'Contador por mes', 3500)],
    calcular(v) {
      if (!(v.s > 0 && v.f > 0)) return error('Completá las dos ofertas.');
      const a = liquido(v.s).liquido * 12 + v.s - aportes(v.s, 'n').total + vacacional(v.s, 'n', 20), r = irpfServ(v.f), b = (v.f - r.bps - r.irpf - pos(v.c)) * 12, d = b - a;
      return salida(d >= 0 ? 'Facturando te queda más' : 'Con sueldo te queda más', Math.abs(d), [['Con sueldo, en el año', a], ['Facturando, en el año', b], ['Diferencia por mes', Math.abs(d) / 12], ['BPS facturando', r.bps], ['IRPF facturando', r.irpf]], [`En el año te quedan <strong>${$f(Math.abs(d))}</strong> más ${d >= 0 ? 'facturando' : 'con sueldo'}.`, 'Con sueldo además tenés licencia paga, seguro de paro, despido y una jubilación mayor. Si cumplís horario y tenés jefe, puede ser una relación laboral aunque factures.']);
    },
    claves: [/(sueldo|dependencia|empleo).*(factur|unipersonal)|factur.*(sueldo|dependencia)|dependiente o/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  T({
    id: 'precio-de-venta', prioridad: 18, titulo: 'Precio de venta con IVA y comisión', corto: 'Para que la ganancia no se la lleven los descuentos.',
    desc: 'Calculá a cuánto vender para que, después del IVA y la comisión de la tarjeta, te quede el margen que querés.',
    fuentes: [{ t: 'DGI', url: 'https://www.gub.uy/direccion-general-impositiva/' }], ayuda: 'El margen se mide sobre el precio sin IVA. La comisión de la tarjeta se cobra sobre el precio final y paga IVA, que podés descontar si estás en el régimen general. En monotributo o literal E elegí "No".',
    campos: [din('c', 'Costo del producto, sin IVA', 500), pct('m', 'Margen que querés', 30), pct('t', 'Comisión de la tarjeta', 3), siNo('iva', '¿Cobrás IVA de 22 %?', 'si')],
    calcular(v) {
      if (!(v.c > 0)) return error('Escribí el costo.'); const i = v.iva === 'si' ? 1.22 : 1, q = 1 - pos(v.m) / 100 - pos(v.t) / 100 * i * (i > 1 ? 1 : 1.22);
      if (q <= 0) return error('Ese margen no es posible: sumado a la comisión pasa del 100 %.');
      const neto = v.c / q, p = neto * i;
      return salida('Precio de venta', p, [['Precio sin IVA', neto], i > 1 && ['IVA para la DGI', p - neto], ['Comisión de la tarjeta', neto * (1 - q - pos(v.m) / 100)], ['Te queda', neto * v.m / 100]], `Vendé a <strong>${$f(p)}</strong> para ganar ${$f(neto * v.m / 100)} por unidad.`);
    },
    claves: [/precio de venta|a cuanto (vender|vendo)|margen/], desdeTexto: h => ({ c: primero(h), m: h.pct })
  });

  T({
    id: 'comision-tarjetas', prioridad: 19, titulo: 'Comisión por cobrar con tarjeta', corto: 'Cuánto te llega de cada venta.',
    desc: 'Poné la comisión de tu POS o link de pago y mirá cuánto te queda de una venta con débito o crédito.',
    fuentes: [{ t: 'ANDE: medios de pago', url: 'https://www.ande.org.uy/' }], ayuda: 'Las comisiones van desde cerca de 1 % en débito hasta más de 4 % en crédito en cuotas, y cambian por rubro y proveedor. A la comisión se le suma IVA. Usá la de tu contrato.',
    campos: [din('v', 'Venta', 5000), pct('t', 'Comisión, sin IVA', 3), num('k', 'Ventas iguales por mes', 100, 'ventas')],
    calcular(v) { if (!(v.v > 0)) return error('Escribí la venta.'); const c = v.v * pos(v.t) / 100, i = c * 0.22; return salida('Te llega', v.v - c - i, [['Comisión', 0 - c], ['IVA de la comisión', 0 - i], ['Costo por mes', (c + i) * pos(v.k)]], `De ${$f(v.v)} te llegan <strong>${$f(v.v - c - i)}</strong>. En el mes, las comisiones suman ${$f((c + i) * pos(v.k))}.`); },
    claves: [/comision.*(tarjeta|pos|debito|credito)|\bpos\b/], desdeTexto: h => ({ v: primero(h), t: h.pct })
  });

  T({
    id: 'ganancia-mercado-libre', prioridad: 21, titulo: 'Cuánto te queda al vender en Mercado Libre', corto: 'Comisión, envío y costo del producto.',
    desc: 'Calculá tu ganancia por venta en Mercado Libre Uruguay después de la comisión con IVA, el envío y el costo.',
    fuentes: [{ t: 'Mercado Libre Uruguay: costos por vender', url: 'https://www.mercadolibre.com.uy/ayuda' }], ayuda: 'La comisión viene cargada con 11 % más IVA, que es una referencia para la publicación clásica. En la premium, con cuotas, ronda 17 %. Cambia según la categoría: confirmala antes de publicar.',
    campos: [din('p', 'Precio publicado', 2500), pct('t', 'Comisión, sin IVA', 11), din('e', 'Envío a tu cargo', 0), din('c', 'Costo del producto', 1400)],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el precio.'); const k = v.p * pos(v.t) / 100 * 1.22, g = v.p - k - pos(v.e) - pos(v.c); return salida('Ganancia por venta', g, [['Comisión con IVA', 0 - k], ['Envío', 0 - pos(v.e)], ['Costo del producto', 0 - pos(v.c)], ['Ganancia sobre el precio', g / v.p * 100, 'pct']], g > 0 ? `Te quedan <strong>${$f(g)}</strong> por venta, antes de tus impuestos.` : `Con este precio perdés <strong>${$f(-g)}</strong> por venta.`); },
    claves: [/mercado ?libre/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'ganancia-uber', prioridad: 22, titulo: 'Cuánto queda manejando con aplicaciones', corto: 'Nafta, comisión, BPS y desgaste del auto.',
    desc: 'Calculá cuánto ganás de verdad por hora con Uber, Cabify o reparto, después de nafta, comisión, aportes y uso del auto.',
    fuentes: [F.combustible, F.valores], ayuda: `La nafta viene con el precio de diciembre de 2026 (${$f(D.nafta)}). En aportes poné lo que pagás al BPS y la DGI por mes. El desgaste cubre service, cubiertas, seguro y pérdida de valor.`,
    campos: [din('b', 'Lo que pagan los pasajeros por mes', 90000), pct('c', 'Comisión de la aplicación', 25), num('km', 'Kilómetros por mes', 3500, 'km'), num('r', 'Consumo cada 100 km', 7.5, 'litros'), din('d', 'Desgaste por kilómetro', 4), din('a', 'BPS e impuestos por mes', 10300), num('h', 'Horas por mes', 200, 'horas')],
    calcular(v) {
      if (!(v.b > 0 && v.h > 0)) return error('Completá ingresos y horas.'); const c = v.b * pos(v.c) / 100, nf = pos(v.km) * pos(v.r) / 100 * D.nafta, d = pos(v.km) * pos(v.d), g = v.b - c - nf - d - pos(v.a);
      return salida('Te queda por mes', g, [['Comisión', 0 - c], ['Nafta', 0 - nf], ['Desgaste del auto', 0 - d], ['BPS e impuestos', 0 - pos(v.a)], ['Por hora', g / v.h]], `Te quedan <strong>${$f(g)}</strong>, unos ${$f(g / v.h)} por hora. La hora del salario mínimo es ${$f(D.sm / 200)} nominales.`, g > 0 ? { barra: [['Te queda', g, COR.a], ['Comisión', c, COR.b], ['Nafta', nf, COR.c], ['Desgaste', d, COR.d], ['Impuestos', pos(v.a), COR.e]] } : {});
    },
    claves: [/uber|cabify|pedidos ?ya|repartidor|delivery|manej.*aplicacion/], desdeTexto: h => ({ b: primero(h) })
  });
})();
