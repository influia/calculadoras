/* Colombia: impuestos y DIAN */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, F, tarifa, aportes, entero, pos, parse, fecha, dias, renta, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, notaUVT, notaLey } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d)), primero = h => h.montos[0], uv = (k, a) => k * (a === 26 ? D.uvt26 : D.uvt);
  const F_RET = { t: 'Tabla de retención en la fuente 2027', url: 'https://siemprealdia.co/colombia/impuestos/tarifas-y-cuantias-minimas-de-retencion-en-la-fuente/' };
  const F_CAL = { t: 'Calendario tributario 2027', url: 'https://goyenlegal.com/calendario-tributario' };
  const F_GO = { t: 'Reforma tributaria de 2026: qué cambia y qué no (Brigard Urrutia)', url: 'https://www.bu.com.co/sites/default/files/2026-12/Newsflash_Reforma_tributaria_Ley_Rescate_Fiscal_vfinal.pdf' };
  const F_EXT = { t: 'DIAN: tráfico postal y envíos urgentes', url: 'https://www.dian.gov.co/Viajeros-y-Servicios-aduaneros/Paginas/Modalidad-de-trafico-postal-y-envios-urgentes.aspx' };
  const F_SIM = { t: 'Tarifas del régimen SIMPLE 2027', url: 'https://www.gerencie.com/reforma-tributaria-2026.html' };
  const F_ICA = { t: 'ICA en Bogotá: tarifas de 2027', url: 'https://www.gerencie.com/ica-en-bogota.html' };

  const camposRenta = (s, dep) => [din('s', 'Sueldo mensual promedio', s), num('m', 'Sueldos en el año', 13, 'sueldos', 'Doce, más la prima.'), din('o', 'Otros ingresos del año', 0, 'Honorarios, arriendos, intereses.'), din('d', 'Deducciones del año', 0, 'Intereses de vivienda, medicina prepagada, pensión voluntaria.'), num('dep', 'Personas a cargo', 0, 'hasta 4'), din('ret', 'Retención que ya te descontaron', 0)];
  function calcRenta(anio, v, hoy) {
    if (!(v.s > 0 || v.o > 0)) return error('Escribe tus ingresos.');
    const ing = pos(v.s) * pos(v.m) + pos(v.o), sm = anio === 2026 ? D.sm26 : D.sm, b = Math.min(pos(v.s), 25 * sm), ap = v.s > 0 ? (anio === 2026 ? b * (0.08 + (b >= 4 * sm ? U.fsp(b * D.sm / D.sm26) / 100 : 0)) : aportes(v.s).total) * 12 : 0;
    const r = renta(anio, { ing, ap, ded: pos(v.d), dep: entero(v.dep) }), x = r.imp - pos(v.ret), p = r.p;
    return salida(x >= 0 ? 'Te falta pagar' : 'Saldo a tu favor', Math.abs(x), [['Ingresos del año', ing], ap && ['Salud, pensión y solidaridad', -ap], ['Deducciones y parte exenta', -r.resta], r.dep && ['Por personas a cargo', -r.dep], ['Base gravable', r.base], ['Base en UVT', r.uvt, 'num'], ['Impuesto del año', r.imp], pos(v.ret) && ['Ya te retuvieron', -v.ret]],
      [r.imp ? `Tu impuesto es <strong>${$f(r.imp)}</strong>: el ${n(r.imp / ing * 100, 1)}% de lo que ganaste.` : 'Con estos datos tu impuesto da cero.', `Debes declarar si tus ingresos llegan a ${$f(p.ingresos * p.uvt)}, aunque el impuesto dé cero.`, hoy]);
  }
  I({
    id: 'renta-2026', prioridad: 9, titulo: 'Declaración de renta del año gravable 2026', tituloCorto: 'Renta de 2026', corto: 'La que presentas entre agosto y octubre de 2027.',
    desc: 'Calcula el impuesto de renta de lo que ganaste en 2026, con las reglas anteriores a la reforma y la UVT de 2026.',
    fuentes: [F.renta, F.leyRes], ayuda: `Para personas con ingresos de trabajo. Usa la UVT de 2026 (${$f(D.uvt26)}). Se restan aportes obligatorios, deducciones y 25% exento (hasta 790 UVT), sin pasar de 40% ni de 1.340 UVT. Cada persona a cargo resta 72 UVT. No incluye dividendos ni ganancias ocasionales.`,
    campos: camposRenta(7000000), calcular: v => calcRenta(2026, v, 'La fecha depende de los dos últimos números de tu cédula.'),
    claves: [/renta.*2026|declaracion de renta|impuesto de renta/], desdeTexto: h => ({ s: primero(h) })
  });
  I({
    id: 'renta-2027', prioridad: 8, titulo: 'Impuesto de renta 2027 con la nueva tabla', tituloCorto: 'Renta de 2027', corto: 'Lo que pagarás en 2028 por lo que ganes este año.',
    desc: 'Calcula cuánto impuesto de renta te toca por lo que ganes en 2027, con el nuevo tramo de 9% y los topes más bajos.',
    fuentes: [F.ley, F.leyRes, F.uvt], ayuda: `La Ley 2646 agrega un tramo de 9% desde 720 UVT, baja el 25% exento a 630 UVT, el tope de rebajas a 1.180 UVT y la resta por persona a cargo a 40 UVT. Se declara en 2028. ${notaUVT}`,
    campos: camposRenta(7000000),
    calcular(v) { const a = calcRenta(2027, v); if (a.error) return a; const y = calcRenta(2026, Object.assign({}, v, { ret: 0 })), z = calcRenta(2027, Object.assign({}, v, { ret: 0 })), q = z.principal.v - y.principal.v; a.explicacion.push(`Con las reglas de 2026 sería ${$f(y.principal.v)}: la diferencia es de ${$f(Math.abs(q))} ${q >= 0 ? 'más' : 'menos'}.`); return a; },
    claves: [/renta.*(2027|nueva|reforma)/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'debo-declarar-renta', prioridad: 12, titulo: '¿Debo declarar renta en 2027?', corto: 'Compara tus números de 2026 con los topes.',
    desc: 'Revisa con tus ingresos, tu patrimonio, tus compras y tus consignaciones de 2026 si debes declarar renta en 2027.',
    fuentes: [F_CAL, F.leyRes], ayuda: `Para el año gravable 2026 declara quien llega a 1.400 UVT de ingresos, compras, tarjeta de crédito o consignaciones (${$f(uv(1400, 26))}), o pasa de 4.500 UVT de patrimonio (${$f(uv(4500, 26))}) al 31 de diciembre. Basta con cumplir uno. Para lo que ganes en 2027 el tope de ingresos baja a 1.040 UVT: ${$f(uv(1040))}. También declara quien es responsable de IVA.`,
    campos: [din('i', 'Ingresos de todo 2026', 60000000), din('p', 'Patrimonio al 31 de diciembre', 180000000, 'Casa, carro, ahorros. Sin restar deudas.'), din('c', 'Compras y consumos del año', 45000000), din('t', 'Pagos con tarjeta de crédito', 12000000), din('b', 'Consignaciones e inversiones', 62000000), siNo('iva', '¿Eres responsable de IVA?')],
    calcular(v) {
      const a = uv(1400, 26), q = uv(4500, 26), c = [['Ingresos', v.i >= a], ['Patrimonio', v.p > q], ['Compras', v.c >= a], ['Tarjeta de crédito', v.t >= a], ['Consignaciones', v.b >= a], ['Responsable de IVA', v.iva === 'si']].filter(x => x[1]).map(x => x[0]);
      const m = Math.max(...[v.i, v.c, v.t, v.b].map(pos));
      return salida('Resultado', c.length ? 'Sí debes declarar' : 'No estás obligado', [c.length ? ['Por qué', c.join(', '), 'texto'] : ['Te faltan para llegar al tope', a - m], ['Tope de ingresos, compras y consignaciones', a], ['Tope de patrimonio', q]], [c.length ? 'Declarar no siempre es pagar: muchas personas declaran y su impuesto da cero.' : 'Aun así puedes declarar por tu cuenta si te retuvieron dinero y quieres recuperarlo.', v.i < a && v.i >= uv(1040) ? `Ojo: con el mismo ingreso en 2027 sí tendrás que declarar en 2028, porque el tope baja a ${$f(uv(1040))}.` : ''], { f: 'texto' });
    },
    claves: [/(debo|tengo que|toca|obligad).*(declarar|renta)|topes?.*renta/], desdeTexto: h => ({ i: primero(h) })
  });

  /* Vencimientos de 2027: día de cada par de dígitos, desde 01-02 */
  const FECHAS = '8/10 8/11 8/12 8/13 8/17 8/18 8/19 8/20 8/23 8/24 8/25 8/26 8/27 9/1 9/2 9/3 9/6 9/7 9/8 9/9 9/10 9/13 9/14 9/15 9/16 9/17 9/20 9/21 9/22 9/23 9/24 9/27 9/28 10/1 10/4 10/5 10/6 10/7 10/8 10/11 10/12 10/13 10/14 10/15 10/19 10/20 10/21 10/22 10/25 10/26'.split(' ').map(x => { const [m, d] = x.split('/'); return new Date(2027, m - 1, +d); });
  I({
    id: 'fecha-declaracion-de-renta', prioridad: 13, titulo: 'Fecha para declarar renta en 2027', corto: 'Tu día según los dos últimos números de la cédula.',
    desc: 'Escribe los dos últimos números de tu cédula y mira qué día vence tu declaración de renta de personas naturales en 2027.',
    fuentes: [F_CAL], ayuda: 'Son los plazos para personas naturales, del 10 de agosto al 26 de octubre de 2027. Cuentan los dos últimos números de la cédula o del NIT, sin el dígito de verificación. Puedes presentar antes. Verifica la fecha en la DIAN cuando se acerque.',
    campos: [txt('c', 'Últimos dos números de tu cédula', '47')],
    calcular(v) {
      const s = String(v.c || '').replace(/\D/g, ''); if (s.length < 2) return error('Escribe al menos los dos últimos números.');
      const k = +s.slice(-2) || 100, f = FECHAS[Math.ceil(k / 2) - 1], h = dias(new Date(), f);
      return salida('Tu fecha límite', fecha(f), [['Día', f.toLocaleDateString('es-CO', { weekday: 'long' }), 'texto'], h > 0 && ['Días que faltan', h, 'entero'], ['Sanción mínima si te pasas', 10 * D.uvt]], `Si tu cédula termina en ${s.slice(-2)}, declara a más tardar el <strong>${fecha(f)}</strong>.`, { f: 'texto' });
    },
    claves: [/(fecha|cuando|plazo|vence|calendario).*(renta|declara)/]
  });

  I({
    id: 'iva', prioridad: 10, titulo: 'Calculadora de IVA en Colombia', corto: 'Suma o saca el 19% o el 5%.',
    desc: 'Suma el IVA a un precio o sepáralo de un valor que ya lo tiene, con la tarifa de 19% o la de 5%.',
    fuentes: [F_GO], ayuda: 'La tarifa general es 19%. La de 5% se aplica a algunos alimentos y otros bienes. Desde 2027 pasan a 19% la gasolina, los celulares y computadores que antes no pagaban, y las compras del exterior de hasta 200 dólares. Para sacar el IVA se divide entre 1,19: no se resta 19%.',
    campos: [din('m', 'Valor', 150000), op('q', '¿Qué necesitas?', 's', [['s', 'Sumar el IVA'], ['r', 'Sacar el IVA que ya incluye']]), op('t', 'Tarifa', '19', [['19', '19%'], ['5', '5%']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe el valor.'); const t = v.t / 100, b = v.q === 's' ? v.m : v.m / (1 + t), i = b * t;
      return salida(v.q === 's' ? 'Total con IVA' : 'Valor sin IVA', v.q === 's' ? b + i : b, [['Valor sin IVA', b], [`IVA (${v.t}%)`, i], ['Total', b + i]], v.q === 's' ? `A ${$f(b)} se le suman ${$f(i)} de IVA: <strong>${$f(b + i)}</strong>.` : `De ${$f(v.m)}, <strong>${$f(i)}</strong> son IVA.`);
    },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), q: /(sacar|quitar|sin iva|incluid|desglos)/.test(h.texto) ? 'r' : 's' })
  });

  I({
    id: 'iva-por-pagar', prioridad: 9, titulo: 'IVA por pagar de tu negocio', corto: 'El que cobraste menos el que pagaste.',
    desc: 'Resta el IVA de tus compras al IVA de tus ventas y mira cuánto debes girar a la DIAN en el periodo.',
    fuentes: [{ t: 'Topes para ser responsable de IVA', url: 'https://siemprealdia.co/colombia/impuestos/iva-datos-clave-a-tener-en-cuenta/' }, F_CAL], ayuda: `IVA generado en ventas, menos IVA descontable de compras y gastos con factura electrónica, menos las retenciones de IVA que te hicieron. Se declara cada dos meses, o cada cuatro si tus ingresos del año anterior fueron menores a 92.000 UVT. Se es responsable de IVA desde 3.500 UVT de ingresos.`,
    campos: [din('v', 'Ventas del periodo sin IVA', 40000000), pct('tv', 'Tarifa de tus ventas', 19), din('c', 'Compras y gastos sin IVA', 22000000), pct('tc', 'Tarifa de tus compras', 19), din('r', 'Retenciones de IVA que te hicieron', 0), din('s', 'Saldo a favor anterior', 0)],
    calcular(v) {
      if (!(v.v >= 0)) return error('Escribe tus ventas.'); const g = v.v * pos(v.tv) / 100, d = pos(v.c) * pos(v.tc) / 100, x = g - d - pos(v.r) - pos(v.s);
      return salida(x >= 0 ? 'IVA por pagar' : 'Saldo a favor', Math.abs(x), [['IVA de tus ventas', g], ['IVA de tus compras', -d], pos(v.r) && ['Retenciones de IVA', -v.r], pos(v.s) && ['Saldo anterior', -v.s]], x >= 0 ? `Debes girar <strong>${$f(x)}</strong>. Ese dinero nunca fue tuyo: conviene apartarlo con cada venta.` : `Pagaste más IVA del que cobraste: te quedan <strong>${$f(-x)}</strong> para el próximo periodo.`);
    },
    claves: [/iva.*(pagar|negocio|descontable|bimestr|empresa)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'cuatro-por-mil', prioridad: 9, titulo: 'Calculadora del 4x1000', corto: 'Cuánto te cobran por mover tu dinero.',
    desc: 'Calcula el impuesto 4x1000 de tus retiros, pagos y transferencias, con la parte exenta de tu cuenta marcada.',
    fuentes: [{ t: 'Exención del 4x1000', url: 'https://www.gerencie.com/exencion-gmf.html' }, F.uvt], ayuda: `Se cobran $4 por cada $1.000 que salen de la cuenta. Cada persona puede marcar una cuenta exenta hasta 350 UVT al mes: ${$f(uv(350))}. Los traslados entre tus propias cuentas del mismo banco no pagan. La reforma también libera los traslados entre tus cuentas de bancos distintos, pero aún no está claro desde qué día. ${notaUVT}`,
    campos: [din('m', 'Dinero que sale de tu cuenta al mes', 25000000), siNo('e', '¿La cuenta está marcada como exenta?', 'si')],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe cuánto mueves.'); const e = v.e === 'si' ? Math.min(v.m, uv(350)) : 0, x = (v.m - e) * 0.004;
      return salida('4x1000 del mes', x, [['Parte exenta', e], ['Parte que paga', v.m - e], ['En un año', x * 12]], x ? `Te cobran <strong>${$f(x)}</strong>.` + (e ? '' : ` Con la cuenta marcada pagarías ${$f(Math.max(0, v.m - uv(350)) * 0.004)}.`) : 'No pagas nada: estás dentro del tope exento.');
    },
    claves: [/4 ?(x|por) ?(1000|mil)|cuatro por mil|\bgmf\b/], desdeTexto: h => ({ m: h.montos.filter(x => x > 1000)[0] })
  });

  I({
    id: 'vender-casa', prioridad: 9, titulo: 'Impuesto por vender una casa o apartamento', corto: 'Ganancia ocasional y lo que no paga.',
    desc: 'Calcula el impuesto de ganancia ocasional al vender tu vivienda, con la exención de 5.000 UVT si vuelves a comprar.',
    fuentes: [{ t: 'Ganancia ocasional en la venta de vivienda', url: 'https://siemprealdia.co/colombia/impuestos/ganancia-ocasional-por-la-venta-de-bien-inmueble/' }, F_GO, F.uvt], ayuda: `Se paga 15% sobre la utilidad si tuviste el inmueble dos años o más. Con menos de dos años, la utilidad se suma a tu renta normal. Las primeras 5.000 UVT de utilidad (${$f(uv(5000))}) no pagan si es tu casa de habitación, el dinero pasa por una cuenta AFC y se usa para otra vivienda o para pagar tu crédito. El notario retiene hasta 1% del precio, que luego descuentas; si es tu casa, baja 10% por cada año que la tuviste. ${notaUVT}`,
    campos: [din('v', 'Precio de venta', 420000000), din('c', 'Costo ante la DIAN', 260000000, 'Lo que pagaste, con mejoras y ajustes de cada año.'), siNo('m', '¿La tienes hace dos años o más?', 'si'), siNo('h', '¿Es tu casa y comprarás otra vivienda?', 'no')],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribe el precio.'); if (v.m !== 'si') return error('Con menos de dos años no es ganancia ocasional: suma la utilidad en la calculadora de renta.');
      const u = pos(v.v - pos(v.c)), e = v.h === 'si' ? Math.min(u, uv(5000)) : 0, x = (u - e) * 0.15, r = v.v * 0.01;
      return salida('Ganancia ocasional', x, [['Utilidad', u], e && ['Exento por ser tu vivienda', -e], ['Retención del notario, como máximo', r], ['Impuesto menos esa retención', x - r]], x ? `Te toca pagar <strong>${$f(x)}</strong> de impuesto. ${v.h === 'si' ? '' : `Si es tu casa y compras otra, puedes ahorrar hasta ${$f(Math.min(u, uv(5000)) * 0.15)}.`}` : 'No pagas ganancia ocasional. Si el notario te retuvo, puedes recuperarlo en tu declaración.');
    },
    claves: [/vend(er|i).*(casa|apartamento|vivienda|inmueble|lote)|ganancia ocasional/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'herencia', prioridad: 9, titulo: 'Impuesto por recibir una herencia', corto: 'Cuánto paga cada heredero.',
    desc: 'Calcula el impuesto de ganancia ocasional de una herencia, con las partes exentas de la vivienda y de cada heredero.',
    fuentes: [{ t: 'Ganancias ocasionales exentas en herencias', url: 'https://www.gerencie.com/guia-renta/conceptos/ganancias-ocasionales-exentas' }, F_GO, F.uvt], ayuda: `Tarifa: 15%. No pagan las primeras 13.000 UVT (${$f(uv(13000))}) de la casa donde vivía la persona, las primeras 6.500 UVT de otros inmuebles y, para cónyuge e hijos, 3.250 UVT de lo que recibe cada uno. Para hermanos, sobrinos u otras personas no aplica esa última parte: es exento 20%, hasta 1.625 UVT. Suponemos partes iguales. No incluye notaría, abogado ni registro. ${notaUVT}`,
    campos: [din('c', 'Casa donde vivía la persona', 900000000), din('i', 'Otros inmuebles', 0), din('o', 'Dinero, carros y otros bienes', 200000000), num('k', 'Herederos', 2), op('p', 'Quiénes son', 'l', [['l', 'Cónyuge o hijos'], ['x', 'Hermanos, sobrinos u otros']])],
    calcular(v) {
      const t = pos(v.c) + pos(v.i) + pos(v.o), k = entero(v.k); if (!t || !k) return error('Escribe los bienes y cuántos herederos son.');
      const g = (pos(v.c - uv(13000)) + pos(v.i - uv(6500)) + pos(v.o)) / k, e = v.p === 'l' ? Math.min(g, uv(3250)) : Math.min(g * 0.2, uv(1625)), x = (g - e) * 0.15;
      return salida('Impuesto de cada heredero', x, [['Recibe cada uno', t / k], ['Parte que no queda exenta por el inmueble', g], ['Exento por heredero', -e], ['Impuesto entre todos', x * k]], x ? `Cada uno paga <strong>${$f(x)}</strong>, el ${n(x / (t / k) * 100, 1)}% de lo que recibe.` : 'Con estos valores nadie paga impuesto, pero la herencia se declara igual.');
    },
    claves: [/herenc|hered|sucesion/], desdeTexto: h => ({ c: primero(h) })
  });

  I({
    id: 'premio-de-loteria', prioridad: 9, titulo: 'Impuesto a loterías, rifas y apuestas', corto: 'Cuánto te queda si ganas un premio.',
    desc: 'Calcula cuánto recibes de un premio de lotería, chance, rifa o apuesta después del impuesto de 20%.',
    fuentes: [F_GO, F_RET], ayuda: `Los premios pagan 20%. Quien paga el premio lo retiene cuando supera 48 UVT: ${$f(uv(48))}. No puedes restar lo que gastaste en boletos. El alza a 30% que se propuso en la reforma no se aprobó. ${notaUVT}`,
    campos: [din('m', 'Premio anunciado', 50000000), num('k', 'Personas que lo reparten', 1)],
    calcular(v) {
      if (!(v.m > 0) || !entero(v.k)) return error('Escribe el premio.'); const r = v.m * 0.2, q = v.m - r;
      return salida('Queda para cada uno', q / entero(v.k), [['Premio', v.m], ['Impuesto (20%)', -r], ['Premio limpio', q]], [`De ${$f(v.m)} quedan <strong>${$f(q)}</strong>.`, v.m <= uv(48) ? 'Por ser un premio pequeño no te lo retienen al pagar, pero se declara igual.' : '']);
    },
    claves: [/loter|chance|baloto|rifa|premio|apuesta/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'dividendos', prioridad: 8, titulo: 'Impuesto a los dividendos 2027', corto: 'Lo que pagas por acciones o por tu empresa.',
    desc: 'Calcula el impuesto de los dividendos que recibes en 2027 si eres persona natural y vives en Colombia.',
    fuentes: [F_GO, F.leyRes, F.uvt], ayuda: `Desde 2027 los dividendos se liquidan aparte: 0% hasta 300 UVT (${$f(uv(300))}) y 10% sobre lo que pase. Sirve para utilidades que ya pagaron impuesto en la empresa. Si no lo pagaron, primero se les aplica la tarifa de la sociedad. ${notaUVT}`,
    campos: [din('m', 'Dividendos del año', 40000000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe los dividendos.'); const x = pos(v.m - uv(300)) * 0.1; return salida('Impuesto', x, [['Parte sin impuesto', Math.min(v.m, uv(300))], ['Recibes', v.m - x], ['Tarifa real', x / v.m * 100, 'pct']], x ? `De ${$f(v.m)} pagas <strong>${$f(x)}</strong>.` : 'No pagas: estás por debajo de 300 UVT.'); },
    claves: [/dividend|\bacciones\b/], desdeTexto: h => ({ m: primero(h) })
  });

  const RET = { c: ['Compras', 10, 2.5, 3.5], s: ['Servicios', 2, 4, 6], h: ['Honorarios (persona natural)', 0, 10, 10], hj: ['Honorarios (empresa)', 0, 11, 11], a: ['Arriendo de inmuebles', 10, 3.5, 3.5], l: ['Loterías y rifas', 48, 20, 20] };
  I({
    id: 'retencion-en-la-fuente', prioridad: 10, titulo: 'Calculadora de retención en la fuente 2027', corto: 'Compras, servicios, honorarios y arriendos.',
    desc: 'Calcula cuánto te retienen o cuánto debes retener en una factura según el concepto, la base mínima y si declara renta.',
    fuentes: [F_RET, F.uvt], ayuda: `Bases mínimas de 2027: compras y arriendos, 10 UVT (${$f(uv(10))}); servicios, 2 UVT (${$f(uv(2))}). Honorarios no tienen base mínima. La retención se calcula sobre el valor sin IVA. No es un impuesto aparte: es un anticipo que restas en tu declaración. ${notaUVT}`,
    campos: [din('m', 'Valor sin IVA', 2000000), op('t', 'Concepto', 's', Object.entries(RET).map(([k, x]) => [k, x[0]])), siNo('d', '¿Quien cobra declara renta?', 'si')],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe el valor.'); const r = RET[v.t], ok = v.m >= uv(r[1]), t = v.d === 'si' ? r[2] : r[3], x = ok ? v.m * t / 100 : 0;
      return salida('Retención', x, [['Base mínima', r[1] ? uv(r[1]) : 'No tiene', r[1] ? undefined : 'texto'], ['Tarifa', t, 'pct'], ['Se paga a quien cobra', v.m - x]], ok ? `Se retienen <strong>${$f(x)}</strong> y se pagan ${$f(v.m - x)}, más el IVA si lo hay.` : `No hay retención: el valor no llega a ${$f(uv(r[1]))}.`);
    },
    claves: [/retencion|retefuente|retener/], desdeTexto: h => ({ m: primero(h), t: /honorario/.test(h.texto) ? 'h' : /arriendo/.test(h.texto) ? 'a' : /compra/.test(h.texto) ? 'c' : 's' })
  });

  const SIM = { t: ['Tienda, minimercado o peluquería', [1.2, 2.8, 4.4, 5.6, 8.1]], c: ['Comercio, industria o servicios técnicos', [1.8, 2.2, 3.9, 5.4, 7]], p: ['Servicios profesionales y consultoría', [5.9, 7.3, 12, 14.5, 16]], r: ['Restaurante, comidas o transporte', [3.4, 3.8, 5.5, 6.3, 8.5]] }, TR = [6000, 15000, 30000, 100000, 130000];
  I({
    id: 'regimen-simple', prioridad: 10, titulo: 'Régimen SIMPLE 2027: cuánto pagarías', corto: 'Tarifa según tu actividad y tus ventas.',
    desc: 'Calcula el impuesto del Régimen Simple de Tributación en 2027 con las nuevas tarifas y el nuevo tope de ingresos.',
    fuentes: [F_SIM, { t: 'Cómo se aplica la tarifa del SIMPLE', url: 'https://nexo.legal/tarifas-regimen-simple/' }, F.uvt], ayuda: `La tarifa se aplica a todos los ingresos brutos del año, no a la utilidad. Reemplaza renta e industria y comercio; si vendes con IVA, el IVA se paga aparte. Puede entrar quien no pase de 130.000 UVT al año: ${$f(uv(130000))}. Cada dos meses se paga un anticipo. ${notaUVT}`,
    campos: [din('m', 'Ingresos brutos del año', 180000000), op('t', 'Actividad', 'c', Object.entries(SIM).map(([k, x]) => [k, x[0]])), din('p', 'Pensión que aportas por tus empleados en el año', 0, 'Se descuenta del impuesto.')],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe tus ingresos.'); const k = v.m / D.uvt, i = TR.findIndex(x => k <= x); if (i < 0) return error(`Pasas del tope de ${$f(uv(130000))}: no puedes estar en el SIMPLE.`);
      const t = SIM[v.t][1][i], b = v.m * t / 100, x = pos(b - pos(v.p));
      return salida('Impuesto del año', x, [['Tarifa', t, 'pct'], ['Ingresos en UVT', k, 'entero'], pos(v.p) && ['Descuento por pensiones', -Math.min(b, v.p)], ['Promedio por mes', x / 12], ['Tu tramo llega hasta', uv(TR[i])]], `Pagarías <strong>${$f(x)}</strong> al año en el SIMPLE. Compáralo con el régimen ordinario: si tu margen es pequeño, el ordinario puede salir mejor.`);
    },
    claves: [/regimen simple|\brst\b|\bsimple\b.*(tribut|impuesto|negocio)/], desdeTexto: h => ({ m: primero(h) })
  });

  I({
    id: 'impuesto-vehicular', prioridad: 10, titulo: 'Impuesto vehicular 2027', corto: 'Según el avalúo de tu carro o moto.',
    desc: 'Calcula cuánto pagas de impuesto de vehículos en 2027 según el valor que le asigna el Ministerio de Transporte.',
    fuentes: [{ t: 'Decreto 1957 de 2026: rangos del impuesto de vehículos', url: 'https://www.valoraanalitik.com/wp-content/uploads/2026/12/DECRETO-No.-1957-DEL-18-DE-DICIEMBRE-DE-2026.pdf' }], ayuda: `Tarifas sobre todo el avalúo: 1,5% hasta ${$f(D.vehiculo[0][0])}, 2,5% hasta ${$f(D.vehiculo[1][0])} y 3,5% por encima. Las motos de más de 125 c. c. pagan 1,5% y las demás no pagan. El avalúo no es el precio de venta: lo publica cada año el Ministerio de Transporte por marca, línea y modelo. El descuento por pronto pago y la fecha los fija cada departamento o Bogotá.`,
    campos: [din('a', 'Avalúo del vehículo', 48000000), op('t', 'Vehículo', 'c', [['c', 'Carro o camioneta'], ['g', 'Moto de más de 125 c. c.'], ['m', 'Moto de hasta 125 c. c.']]), pct('d', 'Descuento por pronto pago', 10, 'Pon 0 si ya pasó la fecha.')],
    calcular(v) {
      if (!(v.a > 0)) return error('Escribe el avalúo.'); if (v.t === 'm') return salida('Impuesto', 0, [], 'Las motos de hasta 125 c. c. no pagan este impuesto. Sí necesitan SOAT y revisión técnico-mecánica.');
      const t = v.t === 'g' ? 1.5 : D.vehiculo.find(x => v.a <= x[0])[1], x = v.a * t / 100, d = x * Math.min(100, pos(v.d)) / 100;
      return salida('Pagas', x - d, [['Tarifa', t, 'pct'], ['Impuesto', x], d && ['Descuento', -d]], `Por un avalúo de ${$f(v.a)} pagas <strong>${$f(x - d)}</strong>.`);
    },
    claves: [/impuesto.*(carro|moto|vehic|automotor)|(carro|moto|vehic).*impuesto/], desdeTexto: h => ({ a: primero(h) })
  });

  I({
    id: 'uvt', prioridad: 9, titulo: 'Convertir UVT a pesos', corto: 'Con la UVT de 2026 y la de 2027.',
    desc: 'Pasa UVT a pesos o pesos a UVT con el valor de cada año, para leer topes, multas y tablas de la DIAN.',
    fuentes: [F.uvt], ayuda: `UVT de 2026: ${$f(D.uvt26)}. ${notaUVT} La UVT es la medida con la que la DIAN actualiza topes y sanciones cada año. Para la declaración que presentas en 2027 se usa la de 2026.`,
    campos: [num('m', 'Cantidad', 1400), op('q', 'Convertir', 'u', [['u', 'UVT a pesos'], ['p', 'Pesos a UVT']]), op('y', 'Año', '27', [['27', '2027 (propuesta)'], ['26', '2026']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const u = v.y === '26' ? D.uvt26 : D.uvt, a = v.q === 'u', x = a ? v.m * u : v.m / u; return salida(a ? 'En pesos' : 'En UVT', x, [['Valor de la UVT', u]], a ? `${n(v.m)} UVT son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${n(x)} UVT</strong>.`, { f: a ? undefined : 'num' }); },
    claves: [/\buvt\b/], desdeTexto: h => ({ m: primero(h), q: h.montos[0] > 100000 ? 'p' : 'u' })
  });

  const F_SAN = { t: 'Sanción por declarar tarde', url: 'https://www.gerencie.com/sancion-por-extemporaneidad.html' };
  I({
    id: 'sancion-por-declarar-tarde', prioridad: 10, titulo: 'Sanción por declarar tarde', corto: 'La multa de extemporaneidad de la DIAN.',
    desc: 'Calcula la sanción por presentar tarde tu declaración de renta o de IVA, con la sanción mínima y la reducción.',
    fuentes: [F_SAN, F.uvt], ayuda: `Es 5% del impuesto a cargo por cada mes o parte de mes, sin pasar de 100%. Si la DIAN ya te envió un emplazamiento, es 10% por mes y hasta 200%. Nunca baja de 10 UVT: ${$f(uv(10))} en 2027. Si no diste impuesto a cargo, se calcula sobre ingresos: 0,5% por mes. La reducción a la mitad pide no haber declarado tarde en los dos años anteriores. ${notaUVT}`,
    campos: [din('i', 'Impuesto a cargo', 12000000), num('m', 'Meses o fracción de retraso', 3, 'meses'), siNo('e', '¿La DIAN ya te emplazó?'), siNo('r', '¿Es tu primera vez en dos años?', 'si', 'Reduce la sanción a la mitad.')],
    calcular(v) {
      const m = Math.ceil(pos(v.m)); if (!m) return error('Escribe los meses de retraso.'); if (!(v.i > 0)) { const x = uv(10); return salida('Sanción mínima', x, [], `Sin impuesto a cargo pagas al menos <strong>${$f(x)}</strong>. Puede ser más, según tus ingresos del año.`); }
      const k = v.e === 'si' ? 2 : 1, a = Math.min(v.i * k, v.i * 0.05 * k * m), re = v.r === 'si' && v.e !== 'si' ? a / 2 : a, x = Math.max(uv(10), re);
      return salida('Sanción', x, [['Sin reducción', a], re < a && ['Con reducción', re], ['Sanción mínima', uv(10)], ['Impuesto y sanción', v.i + x]], [`Pagas <strong>${$f(x)}</strong> de sanción, además del impuesto y sus intereses.`, re < uv(10) ? 'Se aplica la mínima porque la cuenta da menos.' : '']);
    },
    claves: [/(sancion|multa).*(dian|tarde|declara|renta|extempor)|extemporane/], desdeTexto: h => ({ i: primero(h) })
  });

  I({
    id: 'intereses-dian', prioridad: 9, titulo: 'Intereses de mora de la DIAN', corto: 'Lo que crece una deuda de impuestos.',
    desc: 'Calcula los intereses de mora de un impuesto que no pagaste a tiempo con la tasa vigente de la DIAN.',
    fuentes: [F.usura, { t: 'Reforma: alivio para deudas en mora', url: F_GO.url }], ayuda: `La tasa de la DIAN es la de usura menos dos puntos. En diciembre de 2026 es ${n(D.moraDian)}% anual y cambia cada mes. Los intereses son simples: capital × tasa ÷ 365 × días. La Ley 2646 da un alivio para deudas al 30 de septiembre de 2026: 5% anual de interés y 95% menos de sanciones si pagas hasta el 30 de junio de 2027.`,
    campos: [din('m', 'Impuesto que debes', 3000000), num('d', 'Días de retraso', 180, 'días'), pct('t', 'Tasa anual', D.moraDian)],
    calcular(v) { if (!(v.m > 0) || !(v.d > 0)) return error('Completa valor y días.'); const x = v.m * pos(v.t) / 100 / 365 * v.d, a = v.m * 0.05 / 365 * v.d; return salida('Intereses', x, [['Total con el impuesto', v.m + x], ['Por cada día', x / v.d], ['Con el alivio de 5%, si aplica', a]], `Debes <strong>${$f(x)}</strong> de intereses. Pagar pronto importa: cada mes suma cerca de ${$f(x / v.d * 30)}.`); },
    claves: [/(interes|mora).*(dian|impuesto)/], desdeTexto: h => ({ m: primero(h), d: h.dias || undefined })
  });

  I({
    id: 'compras-del-exterior', prioridad: 10, titulo: 'Impuestos por comprar en Temu, Shein o Amazon', tituloCorto: 'Compras del exterior', corto: 'El IVA desde el primer dólar en 2027.',
    desc: 'Calcula cuánto te cuesta en Colombia una compra en el exterior con el IVA de 19% y el arancel desde 200 dólares.',
    fuentes: [F_EXT, { t: 'IVA para compras de hasta 200 dólares', url: 'https://www.elheraldo.co/colombia/2026/12/22/cuanto-costara-comprar-en-shein-y-temu-en-2027-con-el-nuevo-iva-del-19-esto-se-sabe/' }], ayuda: `Desde el 1 de enero de 2027 las compras de hasta US$ 200 también pagan IVA de 19%. Por encima de US$ 200 se suma un arancel de 10%, y el IVA se cobra sobre todo. El límite por envío es de US$ 2.000 y 50 kilos. El casillero puede cobrar aparte. El dólar del 28 de diciembre estaba en ${$f(D.trm)}. Los productos de países con tratado pueden no pagar arancel.`,
    campos: [num('p', 'Precio del producto', 80, 'US$'), num('e', 'Envío y seguro', 10, 'US$'), din('t', 'Precio del dólar', Math.round(D.trm)), siNo('i', '¿La tienda ya te cobró el IVA?')],
    calcular(v) {
      if (!(v.p > 0) || !(v.t > 0)) return error('Escribe precio y dólar.'); if (v.p > 2000) return error('Más de US$ 2.000 no entra como envío postal: es una importación ordinaria.');
      const b = (v.p + pos(v.e)) * v.t, a = v.p > 200 ? b * 0.1 : 0, i = v.i === 'si' ? 0 : (b + a) * 0.19;
      return salida('Costo total', b + a + i, [['Producto y envío', b], a && ['Arancel (10%)', a], ['IVA (19%)', i]], [`Te sale en <strong>${$f(b + a + i)}</strong>.`, a ? 'Si divides la compra en varios envíos a la misma dirección, la DIAN puede juntarlos.' : 'Hasta 2026 muchas compras como esta no pagaban IVA.']);
    },
    claves: [/temu|shein|amazon|aliexpress|exterior|casillero|importa/], desdeTexto: h => ({ p: primero(h) })
  });

  I({
    id: 'impuestos-carro-nuevo', prioridad: 8, titulo: 'Impuestos incluidos en un carro nuevo', corto: 'IVA e impuesto al consumo de 2027.',
    desc: 'Mira cuánto del precio de un carro nuevo son impuestos en 2027, con el IVA y el impuesto al consumo.',
    fuentes: [F_GO, F.leyRes], ayuda: 'Un carro nuevo paga IVA de 19% e impuesto al consumo. Desde 2027 el consumo sube de 8% a 10%, y de 16% a 18% si el valor de origen es de US$ 30.000 o más. Los dos se calculan sobre el precio sin impuestos. Eléctricos e híbridos tienen reglas propias. Las motos de hasta 200 c. c. no pagan consumo.',
    campos: [din('p', 'Precio de vitrina, con impuestos', 85000000), op('c', 'Impuesto al consumo', '10', [['10', '10%: menos de US$ 30.000'], ['18', '18%: US$ 30.000 o más'], ['0', 'No paga: moto de hasta 200 c. c.']])],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const c = +v.c / 100, b = v.p / (1.19 + c), i = b * 0.19, k = b * c, a = b * (1.19 + Math.max(0, c - (c ? 0.02 : 0))); return salida('Impuestos en el precio', i + k, [['Precio sin impuestos', b], ['IVA (19%)', i], k && [`Consumo (${v.c}%)`, k], c && ['Con las tarifas de 2026 costaría', a]], `De ${$f(v.p)}, <strong>${$f(i + k)}</strong> son impuestos.`, { barra: [['Carro', b, COR.a], ['IVA', i, COR.c], ['Consumo', k, COR.b]] }); },
    claves: [/carro nuevo|impuesto al consumo|0 ?km/], desdeTexto: h => ({ p: primero(h) })
  });

  I({
    id: 'digito-de-verificacion', cat: 'utiles', prioridad: 10, titulo: 'Dígito de verificación del NIT', corto: 'El número que va después del guion.',
    desc: 'Escribe tu NIT o tu cédula y calcula el dígito de verificación que pide el RUT, la factura o un banco.',
    fuentes: [{ t: 'Cómo se calcula el dígito de verificación', url: 'https://siemprealdia.co/colombia/impuestos/digito-de-verificacion-del-nit/' }], ayuda: 'Cada número del NIT se multiplica por un factor fijo (3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 y 71, de derecha a izquierda). Se suma y se divide entre 11: del residuo sale el dígito. Para una persona, el NIT es su cédula.',
    campos: [txt('n', 'NIT o cédula, sin el dígito', '800197268')],
    calcular(v) {
      const s = String(v.n || '').split('-')[0].replace(/\D/g, ''); if (s.length < 5 || s.length > 15) return error('Escribe el número completo, sin el guion.');
      const P = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71], r = [...s].reverse().reduce((a, c, i) => a + c * P[i], 0) % 11, d = r > 1 ? 11 - r : r;
      return salida('Dígito de verificación', String(d), [['NIT completo', `${(+s).toLocaleString('es-CO')}-${d}`, 'texto']], `El dígito es <strong>${d}</strong>. Esta cuenta no confirma si el NIT existe: eso se consulta en la DIAN.`, { f: 'texto' });
    },
    claves: [/digito.*verificacion|\bnit\b|\brut\b/]
  });

  const ICA = { g: ['Comercio en general', 11], s: ['Otros servicios', 10], c: ['Consultoría jurídica y contable', 8], t: ['Transporte', 4], i: ['Industria', 11], o: ['Otra tarifa u otro municipio', 0] };
  I({
    id: 'ica', prioridad: 9, titulo: 'Calculadora de ICA', corto: 'Industria y comercio en Bogotá u otro municipio.',
    desc: 'Calcula el impuesto de industria y comercio de tu negocio con las tarifas de Bogotá o la de tu municipio.',
    fuentes: [F_ICA], ayuda: 'Las tarifas del ICA van en pesos por cada mil de ingresos. Mostramos las principales de Bogotá para 2027 y puedes escribir la de tu municipio. Avisos y tableros suma 15% del ICA si tienes aviso en la fachada. Confirma tu tarifa exacta con el código CIIU. Quien está en el SIMPLE ya lo paga ahí.',
    campos: [din('m', 'Ingresos del periodo, sin IVA', 30000000), op('t', 'Actividad en Bogotá', 'g', Object.entries(ICA).map(([k, x]) => [k, x[1] ? `${x[0]} (${n(x[1])} por mil)` : x[0]])), Object.assign(num('o', 'Tarifa por mil', 7, 'por mil'), { cuando: v => v.t === 'o' }), siNo('a', '¿Tienes aviso en la fachada?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ingresos.'); const t = v.t === 'o' ? pos(v.o) : ICA[v.t][1], x = v.m * t / 1000, a = v.a === 'si' ? x * 0.15 : 0; return salida('Pagas', x + a, [['Tarifa', `${n(t)} por mil`, 'texto'], ['ICA', x], a && ['Avisos y tableros (15%)', a]], `Por ${$f(v.m)} de ingresos pagas <strong>${$f(x + a)}</strong>.`); },
    claves: [/\bica\b|industria y comercio|avisos y tableros/], desdeTexto: h => ({ m: primero(h) })
  });
})();
