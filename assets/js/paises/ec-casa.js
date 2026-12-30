/* Ecuador: vivienda, luz, auto y trámites */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, entero, pos, porTabla, luz, parse, mas, dias, fecha, feriados, pago, error, salida, R, din, pct, dt, txt, num, op, siNo, region, COR, primero, deRegion } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d)), P = d => R(Object.assign({ cat: 'utiles' }, d));
  const F_ALC = { t: 'Municipio de Santo Domingo: alcabalas y utilidades', url: 'https://www.gob.ec/gadmsd/tramites/emision-impuesto-alcabalas-utilidades' };
  const F_OL = { t: 'Teleamazonas: sanciones por conducir con alcohol', url: 'https://www.teleamazonas.com/actualidad/noticias/sociedad/multas-penas-conducir-alcohol-ecuador-134958/' };
  const F_LUZ = { t: 'Primicias: descuentos en la planilla de luz', url: 'https://primicias.ec/noticias/economia/guia-pago-planilla-descuento-tarifa-luz' };
  const F_PYP = { t: 'El Comercio: pico y placa en Quito', url: 'https://www.elcomercio.com/actualidad/quito/horarios-pico-y-placa-quito-para-este-miercoles-9-de-diciembre/' };
  const F_RC = { t: 'Registro Civil: servicios y tarifas', url: 'https://www.registrocivil.gob.ec/' };
  const NAF = [['extra', 'Extra o Ecopaís'], ['diesel', 'Diésel premium'], ['otra', 'Súper u otra: escribo el precio']];
  const precio = (k, x) => k === 'otra' ? pos(x) : D.gasolina[k][1], notaGas = `Precios oficiales hasta el ${D.gasolinaHasta}: ${n(3.081, 3)} dólares el galón de Extra y Ecopaís y ${n(3.019, 3)} el de diésel premium. Cambian el 12 de cada mes. La Súper tiene precio libre: escríbelo tú.`;
  const conM = h => ({ m: primero(h) }), conP = h => ({ p: primero(h) });

  /* ---------- Vivienda ---------- */
  T({
    id: 'gastos-compra-casa', prioridad: 10, titulo: 'Gastos de comprar una casa en Ecuador', tituloCorto: 'Gastos de compra', corto: 'Alcabala, notaría y registro.',
    desc: 'Calcula cuánto tienes que sumar al precio de una casa, departamento o terreno por alcabala, notaría y registro de la propiedad.',
    fuentes: [F_ALC, { t: 'Hacecuentas: alcabala y plusvalía', url: 'https://hacecuentas.com/ec/calculadora-impuesto-plusvalia-inmueble-ecuador' }], ayuda: 'La alcabala es 1% del valor más alto entre la escritura y el avalúo del municipio. Se suma un adicional provincial de 10% de ese impuesto. La paga quien compra. Los valores de notaría y registro son ejemplos: pide la proforma, porque cambian según el precio y el cantón.',
    campos: [din('p', 'Precio', 90000), din('a', 'Avalúo municipal (vacío: menor que el precio)', ''), din('n', 'Notaría', 500), din('r', 'Registro de la propiedad', 350), din('o', 'Abogado y otros', 300)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const b = Math.max(v.p, pos(v.a)), a = b * 0.01, d = a * 0.1, o = pos(v.n) + pos(v.r) + pos(v.o), t = a + d + o; return salida('Gastos de compra', t, [['Alcabala', a], ['Adicional provincial', d], ['Notaría', pos(v.n)], ['Registro', pos(v.r)], ['Abogado y otros', pos(v.o)], ['Total con el inmueble', v.p + t]], `Suma <strong>${$f(t)}</strong> al precio, un ${n(t / v.p * 100, 1)}% más.`, { barra: [['Alcabala', a + d, COR.b], ['Notaría', pos(v.n), COR.a], ['Registro', pos(v.r), COR.c], ['Otros', pos(v.o), COR.d]] }); },
    claves: [/alcabala|escritura|gastos.*(casa|terreno|compra)|comprar.*(casa|terreno|departamento)/], desdeTexto: conP
  });

  T({
    id: 'vender-casa', prioridad: 17, titulo: 'Cuánto te queda al vender una casa', corto: 'Menos plusvalía, corredor y deuda.',
    desc: 'Resta la plusvalía, la comisión y la deuda pendiente para saber cuánto dinero recibes al vender tu casa o terreno.',
    fuentes: [{ t: 'Hacecuentas: plusvalía de inmuebles', url: 'https://hacecuentas.com/ec/calculadora-impuesto-plusvalia-inmueble-ecuador' }], ayuda: 'La plusvalía es 10% de la ganancia, con una rebaja de 5% por cada año desde el segundo. La comisión es la que acuerdes con el corredor, más 15% de IVA: 5% es un ejemplo.',
    campos: [din('p', 'Precio de venta', 90000), din('c', 'Lo que te costó, con mejoras', 65000), num('y', 'Años que fue tuyo', 6, 'años'), pct('i', 'Comisión del corredor, sin IVA', 5), din('d', 'Deuda que falta pagar', 0)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const y = entero(v.y), g = pos(v.p - pos(v.c)), pl = y > 20 ? 0 : g * Math.max(0, 1 - Math.max(0, y - 1) * 0.05) * 0.1, im = v.p * pos(v.i) / 100 * 1.15, q = v.p - pl - im - pos(v.d); return salida('Te queda', q, [['Plusvalía', 0 - pl], ['Comisión con IVA', 0 - im], pos(v.d) && ['Deuda', 0 - v.d], ['Ganancia contra lo que te costó', v.p - pl - im - pos(v.c)]], `De ${$f(v.p)} recibes <strong>${$f(q)}</strong>.`); },
    claves: [/cuanto.*queda.*vend/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'entrada-arriendo', prioridad: 11, titulo: 'Cuánto necesitas para entrar a un arriendo', tituloCorto: 'Entrar a un arriendo', corto: 'Primer mes, garantía y mudanza.',
    desc: 'Suma todo lo que hay que pagar para arrendar: primer mes, garantía, corredor y mudanza.',
    fuentes: [{ t: 'El Comercio: nueva Ley de Inquilinato', url: 'https://www.elcomercio.com/actualidad/nueva-ley-de-inquilinato-vigencia-limites-duenos-inquilinos-2026/' }], ayuda: 'Desde el 21 de diciembre de 2026 la garantía no puede pasar de dos meses de arriendo, y el dueño tiene hasta 15 días para devolverte el saldo al salir. Pide un recibo y haz un inventario con fotos. El arriendo de una vivienda para vivir no lleva IVA; el de una oficina o local, sí.',
    campos: [din('m', 'Arriendo por mes', 300), num('g', 'Garantía, en meses', 2, 'meses'), din('a', 'Alícuota o condominio', 30), din('c', 'Corredor', 0), din('u', 'Mudanza y conexiones', 120)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el arriendo.'); const g = v.m * pos(v.g), p = v.m + pos(v.a), t = p + g + pos(v.c) + pos(v.u); return salida('Necesitas al entrar', t, [['Primer mes con alícuota', p], ['Garantía, que se recupera', g], ['Corredor', pos(v.c)], ['Mudanza y conexiones', pos(v.u)], ['Ingreso recomendado', p / 0.3]], [`Ten listos <strong>${$f(t)}</strong>.`, pos(v.g) > 2 ? 'Ojo: la ley no permite pedir más de dos meses de garantía.' : '', 'Para que no te apriete, el arriendo no debería pasar el 30% de lo que recibe tu hogar.'], { barra: [['Primer mes', p, COR.a], ['Garantía', g, COR.c], ['Corredor', pos(v.c), COR.b], ['Mudanza', pos(v.u), COR.d]] }); },
    claves: [/arriend|arrendar|alquil/], desdeTexto: conM
  });

  T({
    id: 'arrendar-o-comprar', prioridad: 16, titulo: 'Arrendar o comprar en Ecuador', tituloCorto: 'Arrendar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compara comprar con un crédito y arrendar mientras inviertes la diferencia, a los años que elijas.',
    fuentes: [F.bce], ayuda: 'Quien compra paga entrada, gastos, cuota y mantenimiento, y al final tiene la casa menos la deuda. Quien arrienda invierte la entrada y lo que se ahorra cada mes. Los gastos de compra se cuentan como 2% del precio.',
    campos: [din('p', 'Precio de la vivienda', 90000), pct('e', 'Entrada', 20), pct('t', 'Tasa del crédito', D.tasa.vivienda[1]), num('y', 'Plazo del crédito', 20, 'años'), din('a', 'Arriendo de algo parecido', 420), pct('m', 'Mantenimiento e impuestos por año, del precio', 1), pct('s', 'Suba de la vivienda por año', 2), pct('i', 'Suba del arriendo por año', 2), pct('r', 'Lo que rinden tus ahorros por año', 5), num('k', 'Años a comparar', 10, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12, K = Math.min(60, entero(v.k)) * 12; if (!(v.p > 0 && N && K && v.a > 0)) return error('Completa los datos.');
      const ent = v.p * pos(v.e) / 100, g = v.p * 0.02, i = pos(v.t) / 1200, r = pos(v.r) / 1200, c = pago(v.p - ent, i, N); let s = v.p - ent, inv = ent + g, casa = 0;
      for (let q = 0; q < K; q++) { const y = Math.floor(q / 12), cuo = q < N ? c : 0, man = v.p * Math.pow(1 + (v.s || 0) / 100, y) * pos(v.m) / 1200, al = v.a * Math.pow(1 + pos(v.i) / 100, y); if (q < N) s = s * (1 + i) - c; const d = cuo + man - al; inv = inv * (1 + r) + Math.max(0, d); casa = casa * (1 + r) + Math.max(0, -d); }
      const x = v.p * Math.pow(1 + (v.s || 0) / 100, K / 12) - pos(s) + casa, d = x - inv;
      return salida(d >= 0 ? 'Comprando tienes más' : 'Arrendando tienes más', Math.abs(d), [['Cuota del crédito', c], ['Entrada y gastos', ent + g], ['Patrimonio si compras', x], ['Patrimonio si arriendas', inv]], `A los ${entero(v.k)} años, ${d >= 0 ? 'comprar' : 'arrendar e invertir la diferencia'} te deja <strong>${$f(Math.abs(d))}</strong> más. Cambia la suba de la vivienda y mira cómo se mueve.`);
    },
    claves: [/(arrendar|alquilar) o comprar|comprar o (arrendar|alquilar)/]
  });

  /* ---------- Luz y canasta ---------- */
  T({
    id: 'planilla-de-luz', prioridad: 9, titulo: 'Calculadora de planilla de luz en Ecuador', tituloCorto: 'Planilla de luz', corto: 'Según los kWh del mes.',
    desc: 'Estima tu planilla de luz residencial según los kWh del mes, con el precio de cada tramo de consumo.',
    fuentes: [F.luz, F.luz27], ayuda: `Cada parte de tu consumo se paga a su precio: 9,1 centavos los primeros 50 kWh, unos 10 centavos hasta 500, y mucho más desde 700. Se suma ${$f(D.luzFijo)} de comercialización. Para 2027 el Gobierno confirmó que la tarifa de hogares no sube. En la Empresa Eléctrica Quito los primeros tramos son algo más baratos, y en la Costa hay una tarifa menor en la temporada de calor para consumos altos. La basura, el alumbrado y los bomberos se cobran aparte: súmalos con el monto de tu planilla.`,
    campos: [num('m', 'Consumo del mes', 220, 'kWh'), din('o', 'Basura, alumbrado y bomberos', 5)],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe tu consumo.'); const e = luz(v.m), t = e + D.luzFijo + pos(v.o), i = D.luz.findIndex(([h]) => v.m <= h); return salida('Planilla del mes', t, [['Energía', e], ['Comercialización', D.luzFijo], ['Otros cobros', pos(v.o)], ['Precio promedio por kWh', v.m > 0 ? e / v.m : 0], ['Si gastas 10% menos, ahorras', e - luz(v.m * 0.9)]], [`Pagarías cerca de <strong>${$f(t)}</strong>.`, D.luz[i][1] >= 0.1285 ? `Tus últimos kWh ya cuestan ${n(D.luz[i][1] * 100, 1)} centavos cada uno: ahí rinde más ahorrar.` : ''], { barra: [['Energía', e, COR.a], ['Comercialización', D.luzFijo, COR.c], ['Otros', pos(v.o), COR.d]] }); },
    claves: [/\bluz\b|kwh|planilla|electric/], desdeTexto: conM
  });

  T({
    id: 'luz-tercera-edad', prioridad: 15, titulo: 'Descuento de luz para adultos mayores', tituloCorto: 'Luz: tercera edad', corto: 'Mitad de precio en los primeros 138 kWh.',
    desc: 'Calcula cuánto te descuentan de la planilla de luz si tienes 65 años o más.',
    fuentes: [F_LUZ, F.luz], ayuda: 'Los adultos mayores pagan la mitad por los primeros 138 kWh del mes. Lo que pasa de ahí se paga completo. Hay que pedirlo en la empresa eléctrica con la cédula y una planilla al día. Las personas con discapacidad tienen otro descuento, con su propio trámite.',
    campos: [num('m', 'Consumo del mes', 180, 'kWh')],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe tu consumo.'); const d = luz(Math.min(138, v.m)) / 2, t = luz(v.m) + D.luzFijo; return salida('Te descuentan', d, [['Planilla sin descuento', t], ['Planilla con descuento', t - d], ['Ahorro por año', d * 12]], `Ahorras <strong>${$f(d)}</strong> por mes, sin contar basura y alumbrado.`); },
    claves: [/luz.*(tercera|adulto|mayor|jubilad)|(tercera edad|adulto mayor).*luz/], desdeTexto: conM
  });

  const AP = { aire: ['Aire acondicionado de 12.000 BTU', 1100, 8], ducha: ['Ducha eléctrica', 4500, 0.5], refri: ['Refrigeradora', 60, 24], cocina: ['Cocina de inducción', 1500, 2], lavadora: ['Lavadora', 500, 0.7], ventilador: ['Ventilador', 60, 10], plancha: ['Plancha', 1200, 0.4], tv: ['Televisor', 100, 5], compu: ['Computadora de escritorio', 200, 6] };
  T({
    id: 'consumo-electrodomestico', prioridad: 13, titulo: 'Cuánto gasta el aire, la ducha y otros aparatos', tituloCorto: 'Gasto de un aparato', corto: 'En dólares por mes.',
    desc: 'Mira cuánto suma a tu planilla de luz cada aparato según las horas que lo usas por día.',
    fuentes: [F.luz], ayuda: 'Los vatios son de referencia: el dato exacto está en la etiqueta. El gasto se calcula sumando ese consumo al del resto de la casa, porque los últimos kWh son los más caros.',
    campos: [op('a', 'Aparato', 'aire', Object.entries(AP).map(([k, x]) => [k, x[0]])), num('w', 'Vatios (vacío: referencia)', '', 'W'), num('h', 'Horas por día (vacío: referencia)', '', 'horas'), num('k', 'Consumo del resto de la casa', 180, 'kWh')],
    calcular(v) { const A = AP[v.a], w = v.w > 0 ? v.w : A[1], h = v.h > 0 ? Math.min(24, v.h) : A[2], e = w * h * 30 / 1000, k = pos(v.k), x = luz(k + e) - luz(k), m = Math.min(e, w * 30 / 1000); return salida('Suma por mes', x, [['Consumo', e, 'num', 'kWh'], ['Horas por día', h, 'num'], ['Por año', x * 12], ['Una hora menos por día ahorra', luz(k + e) - luz(k + e - m)]], `${A[0]}: cerca de <strong>${$f(x)}</strong> más por mes.`); },
    claves: [/aire acondicionado|ducha|electrodomestico|refriger|induccion|ventilador/], desdeTexto: h => ({ a: /ducha/.test(h.texto) ? 'ducha' : /refriger/.test(h.texto) ? 'refri' : /induccion/.test(h.texto) ? 'cocina' : /ventilador/.test(h.texto) ? 'ventilador' : 'aire' })
  });

  /* ---------- Auto y viajes ---------- */
  T({
    id: 'gasolina', prioridad: 12, titulo: 'Precio de la gasolina en Ecuador y gasto por mes', tituloCorto: 'Gasolina', corto: 'Llenar el tanque y gasto mensual.',
    desc: 'Calcula cuánto cuesta llenar el tanque y cuánto gastas por mes con Extra, Ecopaís, diésel o Súper.',
    fuentes: [F.gasolina], ayuda: notaGas,
    campos: [op('c', 'Combustible', 'extra', NAF), num('x', 'Precio del galón, solo si es Súper u otra', '', 'dólares'), num('l', 'Tanque', 12, 'galones'), num('k', 'Kilómetros por mes', 1000, 'km'), num('r', 'Rendimiento', 40, 'km por galón')],
    calcular(v) { const p = precio(v.c, v.x); if (!p) return error('Escribe el precio del galón.'); if (!(v.l > 0 && v.r > 0)) return error('Completa el tanque y el rendimiento.'); const g = pos(v.k) / v.r; return salida('Llenar el tanque', v.l * p, [['Gasto por mes', g * p], ['Galones por mes', g, 'num'], ['Costo por kilómetro', p / v.r], ['Kilómetros con un tanque', v.l * v.r, 'num', 'km']], `Un tanque de ${n(v.l)} galones cuesta <strong>${$f(v.l * p)}</strong>. En el mes gastas ${$f(g * p)}.`); },
    claves: [/gasolina|ecopais|diesel|combustible|tanque/], desdeTexto: h => ({ c: /diesel/.test(h.texto) ? 'diesel' : undefined, l: primero(h) })
  });

  T({
    id: 'costo-viaje', prioridad: 10, titulo: 'Costo de un viaje en carro por Ecuador', tituloCorto: 'Costo de un viaje', corto: 'Gasolina y peajes.',
    desc: 'Calcula cuánto gastas en gasolina y peajes para viajar en carro y cuánto pone cada persona.',
    fuentes: [F.gasolina], ayuda: `${notaGas} Los kilómetros y peajes los pones tú: en las subidas de la Sierra el carro rinde menos.`,
    campos: [num('m', 'Kilómetros de ida', 420, 'km'), op('v', '¿Ida y vuelta?', '2', [['2', 'Sí'], ['1', 'Solo ida']]), op('c', 'Combustible', 'extra', NAF), num('x', 'Precio del galón, solo si es Súper u otra', '', 'dólares'), num('r', 'Rendimiento', 38, 'km por galón'), din('p', 'Peajes por sentido', 5), num('q', 'Personas', 3, 'personas')],
    calcular(v) { const pr = precio(v.c, v.x); if (!pr) return error('Escribe el precio del galón.'); if (!(v.m > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const s = +v.v, g = v.m * s / v.r, a = g * pr, p = pos(v.p) * s, t = a + p, q = Math.max(1, entero(v.q)); return salida('Costo del viaje', t, [['Combustible', a], ['Peajes', p], ['Por persona', t / q], ['Galones', g, 'num']], `El viaje cuesta <strong>${$f(t)}</strong>, o ${$f(t / q)} por persona.`, { barra: [['Combustible', a, COR.a], ['Peajes', p, COR.c]] }); },
    claves: [/viaj|peaje/], desdeTexto: conM
  });

  const TIPOV = { carro: ['Carro particular', 36], moto: ['Moto', 31], elec: ['Vehículo eléctrico', 10], pub: ['Público o comercial', 41] }, MES = ['', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre'];
  T({
    id: 'matricula-vehicular', prioridad: 13, titulo: 'Matrícula vehicular en Ecuador: valor y mes', tituloCorto: 'Matrícula vehicular', corto: 'Impuesto, tasa y calendario por placa.',
    desc: 'Estima cuánto pagas de matrícula por tu carro o moto y en qué mes te toca según el último dígito de la placa.',
    fuentes: [F.vehiculo, F.ant], ayuda: 'Suma el impuesto a la propiedad según el avalúo y la tasa de matrícula de la ANT: 36 dólares el carro, 31 la moto y 41 el transporte público. El calendario va de febrero, para placas que terminan en 1, a noviembre, para las que terminan en 0. No están la tasa del SPPAT, la revisión técnica ni las tasas de cada municipio o provincia: súmalas en Otros. El total exacto sale en la página del SRI con tu placa.',
    campos: [din('m', 'Avalúo del vehículo', 12000), op('t', 'Tipo', 'carro', Object.entries(TIPOV).map(([k, x]) => [k, x[0]])), num('d', 'Último dígito de la placa', 4), siNo('a', '¿Estás atrasado?'), din('u', 'Multas pendientes', 0), din('o', 'Otros: SPPAT, revisión y tasas locales', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el avalúo.'); const d = entero(v.d) % 10, i = porTabla(v.m, D.vehiculo).x, t = TIPOV[v.t][1], r = v.a === 'si' ? 25 : 0, s = i + t + r + pos(v.u) + pos(v.o); return salida('Matrícula aproximada', s, [['Impuesto a la propiedad', i], ['Tasa de matrícula', t], r && ['Recargo por atraso', r], pos(v.u) && ['Multas', v.u], pos(v.o) && ['Otros', v.o], ['Te toca en', MES[d || 10], 'texto']], `Prepara por lo menos <strong>${$f(s)}</strong>. Te toca en ${MES[d || 10]}.`, { barra: [['Impuesto', i, COR.a], ['Tasa', t, COR.c], ['Atraso y multas', r + pos(v.u), COR.b], ['Otros', pos(v.o), COR.d]] }); },
    claves: [/matricula/], desdeTexto: conM
  });

  T({
    id: 'costo-auto', prioridad: 18, titulo: 'Cuánto cuesta tener un carro', corto: 'Gasolina, matrícula, seguro y desgaste.',
    desc: 'Suma todos los gastos de tu carro en el año y mira cuánto te sale por mes y por kilómetro.',
    fuentes: [F.gasolina, F.vehiculo], ayuda: 'Usa la gasolina Extra y el impuesto según el valor que pusiste, más 36 dólares de matrícula. El seguro, el mantenimiento y la pérdida de valor son ejemplos que puedes cambiar.',
    campos: [din('m', 'Valor del carro', 12000), num('k', 'Kilómetros por año', 12000, 'km'), num('r', 'Rendimiento', 40, 'km por galón'), din('s', 'Seguro por año', 450), din('t', 'Mantenimiento y llantas por año', 500), din('g', 'Garaje por año', 0), pct('d', 'Pérdida de valor por año', 8)],
    calcular(v) { if (!(v.m > 0 && v.k > 0 && v.r > 0)) return error('Completa el valor, los kilómetros y el rendimiento.'); const g = v.k / v.r * D.gasolina.extra[1], i = porTabla(v.m, D.vehiculo).x + 36, d = v.m * pos(v.d) / 100, o = pos(v.s) + pos(v.t) + pos(v.g), t = g + i + d + o; return salida('Costo por mes', t / 12, [['Gasolina por año', g], ['Matrícula e impuesto', i], ['Seguro, mantenimiento y garaje', o], ['Pérdida de valor', d], ['Costo por kilómetro', t / v.k]], `Tener el carro te cuesta <strong>${$f(t / 12)}</strong> por mes.`, { barra: [['Gasolina', g, COR.a], ['Matrícula', i, COR.b], ['Seguro y mantenimiento', o, COR.c], ['Pérdida de valor', d, COR.d]] }); },
    claves: [/^(?!.*viaj).*(costo|cuesta|gasto|mantener).*\b(carro|auto)\b/], desdeTexto: conM
  });

  const CLASE = { '1': ['Primera clase', 100, 10], '2': ['Segunda clase', 50, 9], '3': ['Tercera clase', 40, 7.5], '4': ['Cuarta clase', 30, 6], '5': ['Quinta clase', 15, 4.5], '6': ['Sexta clase', 10, 3], '7': ['Séptima clase', 5, 1.5] };
  T({
    id: 'multas-de-transito', prioridad: 12, titulo: 'Multas de tránsito 2027 en Ecuador', tituloCorto: 'Multas de tránsito', corto: 'Valor y puntos según la clase.',
    desc: 'Mira cuánto cuesta una multa de tránsito en 2027 según su clase y cuántos puntos pierdes en la licencia.',
    fuentes: [F.multas, F.sbu], ayuda: `Las multas son un porcentaje del salario básico, así que suben cada enero: con ${$f(D.sbu)} van de 25 a 500 dólares. La clase figura en la boleta. Pasar el límite de velocidad dentro del rango moderado es de cuarta clase y por encima, de primera. La licencia tiene 30 puntos. En diciembre de 2026 la Asamblea aprobó una reforma que todavía no estaba en vigor.`,
    campos: [op('q', 'Clase de la contravención', '4', Object.entries(CLASE).map(([k, x]) => [k, `${x[0]} (${x[1]}% del básico)`])), num('p', 'Puntos que tienes', 30, 'puntos')],
    calcular(v) { const [c, k, u] = CLASE[v.q], x = D.sbu * k / 100, r = Math.max(0, pos(v.p) - u); return salida('Multa', x, [['Puntos que pierdes', u, 'num'], ['Puntos que te quedan', r, 'num'], ['En días de salario básico', x / (D.sbu / 30), 'num']], [`Una contravención de ${c.toLowerCase()} cuesta <strong>${$f(x)}</strong>.`, v.q === '1' ? 'Las de primera clase también pueden tener tres días de prisión.' : '', r ? '' : 'Te quedas sin puntos: se suspende la licencia y hay que hacer un curso.']); },
    claves: [/multa|contravencion|infraccion|puntos.*licencia|exceso de velocidad/]
  });

  T({
    id: 'multa-alcohol', prioridad: 17, titulo: 'Sanción por manejar con alcohol en Ecuador', tituloCorto: 'Multa por alcohol', corto: 'Según lo que marca el alcotest.',
    desc: 'Mira la multa, los puntos y los días de prisión según los gramos de alcohol por litro de sangre.',
    fuentes: [F_OL, F.sbu], ayuda: 'La sanción empieza en 0,3 gramos por litro de sangre. De 0,3 a 0,8 es un salario básico, 5 puntos y 5 días de prisión. De 0,8 a 1,2 son dos, 10 puntos y 15 días. Desde 1,2 son tres, 60 días de suspensión y 30 de prisión. Para transporte público, comercial o de carga el límite es 0,1. No calcula cuánto puedes tomar: si vas a manejar, no tomes.',
    campos: [num('a', 'Resultado', 0.5, 'g/l'), siNo('t', '¿Transporte público o de carga?')],
    calcular(v) { const a = pos(v.a); if (v.t === 'si') return a > 0.1 ? salida('Prisión', 90, [['Puntos que pierdes', 30, 'num']], 'Para conductores de transporte público, comercial o de carga la sanción es la más alta: pierden los 30 puntos de la licencia.', { f: 'num', u: 'días' }) : salida('Prisión', 0, [], 'No pasa el límite de 0,1 gramos por litro.', { f: 'num', u: 'días' }); const x = a < 0.3 ? null : a < 0.8 ? [1, '5 puntos', 5] : a < 1.2 ? [2, '10 puntos', 15] : [3, '60 días de suspensión', 30]; return x ? salida('Multa', x[0] * D.sbu, [['Licencia', x[1], 'texto'], ['Prisión', x[2], 'num', 'días']], `Son <strong>${$f(x[0] * D.sbu)}</strong> y ${x[2]} días de prisión.`) : salida('Multa', 0, [], 'Queda por debajo de 0,3 gramos por litro. Aun así, manejar después de tomar es peligroso.'); },
    claves: [/alcohol|alcotest|borracho|embriaguez/]
  });

  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  T({
    id: 'pico-y-placa', prioridad: 11, titulo: 'Pico y placa en Quito: tu día y la multa', tituloCorto: 'Pico y placa', corto: 'Con el último dígito de tu placa.',
    desc: 'Pon el último dígito de tu placa y mira qué día y en qué horario no puedes circular en Quito, y cuánto cuesta la multa.',
    fuentes: [F_PYP, F.sbu], ayuda: 'Rige de lunes a viernes, de 6:00 a 9:30 y de 16:00 a 20:00. Lunes: placas 1 y 2; martes: 3 y 4; miércoles: 5 y 6; jueves: 7 y 8; viernes: 9 y 0. No rige en feriados nacionales ni fines de semana. La multa es 15% del salario básico la primera vez, 30% la segunda y 50% desde la tercera. Puede cambiar por una resolución del Municipio.',
    campos: [num('d', 'Último dígito de la placa', 7), op('k', 'Si te multan, sería', '1', [['1', 'La primera vez'], ['2', 'La segunda'], ['3', 'La tercera o más']])],
    calcular(v) { const d = entero(v.d) % 10, w = d ? Math.ceil(d / 2) : 5, h = new Date(); h.setHours(0, 0, 0, 0); let f = h; const fe = q => feriados(q.getFullYear()).some(x => +x[0] === +q); while (f.getDay() !== w || fe(f)) f = mas(f, 1); return salida('No circulas los', DIAS[w], [['Horario', '6:00 a 9:30 y 16:00 a 20:00', 'texto'], ['La próxima vez', fecha(f), 'texto'], ['Multa', $f(D.sbu * { 1: 0.15, 2: 0.3, 3: 0.5 }[v.k]), 'texto']], `Tu placa terminada en ${d} no circula los <strong>${DIAS[w]}</strong> en las horas pico.`, { f: 'texto' }); },
    claves: [/pico y placa/], desdeTexto: h => ({ d: h.montos.length ? h.montos[0] % 10 : undefined })
  });

  const LIC = { nn: ['No profesional, primera vez', 68], nr: ['No profesional, renovación', 68], pn: ['Profesional, primera vez', 110], pr: ['Profesional, renovación', 110], f: ['Tipo F, para personas con discapacidad', 42], du: ['Duplicado', 26] };
  T({
    id: 'licencia-de-conducir', prioridad: 14, titulo: 'Cuánto cuesta la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'Sacarla, renovarla o pedir un duplicado.',
    desc: 'Calcula cuánto pagas en la ANT por tu licencia de conducir y suma la escuela, los exámenes y las multas pendientes.',
    fuentes: [F.ant, { t: 'Vistazo: licencias de conducir 2026', url: 'https://www.vistazo.com/servicios/2026-07-13-licencias-conducir-ecuador-2026-costos-requisitos-paso-paso-renovarla-EA11110664' }], ayuda: 'Son los valores del tarifario de la ANT de 2026: 68 dólares la licencia no profesional, 110 la profesional y 26 el duplicado. Al renovar, quien tiene los 30 puntos y ninguna infracción en cinco años paga la mitad. La escuela de conducción y los exámenes médicos van aparte. Si tienes multas, hay que pagarlas antes.',
    campos: [op('q', 'Trámite', 'nr', Object.entries(LIC).map(([k, x]) => [k, x[0]])), siNo('b', '¿Cinco años sin infracciones y con 30 puntos?'), din('e', 'Escuela de conducción', 0), din('x', 'Exámenes médicos y otros', 0), din('m', 'Multas pendientes', 0)],
    calcular(v) { const [t, y] = LIC[v.q], x = v.b === 'si' && 'nr pr'.includes(v.q) ? y / 2 : y, s = x + pos(v.e) + pos(v.x) + pos(v.m); return salida('Total', s, [['Pago a la ANT', x], pos(v.e) && ['Escuela', v.e], pos(v.x) && ['Exámenes y otros', v.x], pos(v.m) && ['Multas', v.m]], `${t}: pagas <strong>${$f(x)}</strong> a la ANT.`); },
    claves: [/licencia.*(conducir|manejar)|sacar.*licencia|renovar.*licencia/]
  });

  /* ---------- Trámites y fechas ---------- */
  const PROV = ['', 'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Cotopaxi', 'Chimborazo', 'El Oro', 'Esmeraldas', 'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo', 'Pastaza', 'Pichincha', 'Tungurahua', 'Zamora Chinchipe', 'Galápagos', 'Sucumbíos', 'Orellana', 'Santo Domingo de los Tsáchilas', 'Santa Elena'];
  const digito = s => { const t = [...s.slice(0, 9)].reduce((a, x, i) => { let k = +x * (i % 2 ? 1 : 2); if (k > 9) k -= 9; return a + k; }, 0); return (10 - t % 10) % 10; };
  P({
    id: 'validar-cedula', prioridad: 10, titulo: 'Validar una cédula o RUC de Ecuador', tituloCorto: 'Validar cédula o RUC', corto: 'Revisa si el número está bien escrito.',
    desc: 'Comprueba si un número de cédula o RUC de persona natural está bien escrito con su dígito verificador.',
    fuentes: [{ t: 'Hacecuentas: validador de cédula', url: 'https://hacecuentas.com/ec/validar-cedula' }], ayuda: 'Los dos primeros números son la provincia donde se inscribió la cédula. El décimo se calcula con los otros nueve: se multiplican por 2 y por 1 de forma alternada, se suman y se busca lo que falta para la decena siguiente. El RUC de una persona es su cédula más 001. El número no sale de tu navegador. No confirma que exista ni a quién pertenece.',
    campos: [txt('c', 'Cédula o RUC', '1700000001')],
    calcular(v) {
      const s = String(v.c || '').replace(/\D/g, ''); if (s.length !== 10 && s.length !== 13) return error('La cédula tiene 10 números y el RUC, 13.'); const p = +s.slice(0, 2), pv = PROV[p] || (p === 30 ? 'Inscrita en el exterior' : ''), t = +s[2]; if (!pv) return salida('Número con error', 'No es válido', [], 'Los dos primeros números no corresponden a ninguna provincia.', { f: 'texto' });
      if (t >= 6) return s.length === 13 ? salida('Formato de RUC', t === 9 ? 'Empresa o sociedad' : t === 6 ? 'Entidad pública' : 'Persona natural', [['Provincia', pv, 'texto']], 'Este tipo de RUC no se puede comprobar con el dígito de la cédula. Revísalo en la página del SRI.', { f: 'texto' }) : salida('Número con error', 'No es válido', [], 'El tercer número de una cédula es menor que 6. Consulta en el Registro Civil si la tuya es distinta.', { f: 'texto' });
      const d = digito(s), ok = d === +s[9] && (s.length === 10 || +s.slice(10) > 0);
      return salida(ok ? 'Número bien escrito' : 'Número con error', ok ? s : 'No coincide', [['Provincia de inscripción', pv, 'texto'], ['Último dígito correcto', d, 'num'], ok && s.length === 10 && ['RUC como persona natural', s + '001', 'texto']], ok ? 'El dígito verificador coincide.' : 'Revisa si hay un número cambiado de lugar.', { f: 'texto' });
    },
    claves: [/validar|cedula|\bruc\b/], desdeTexto: h => ({ c: (/\d{10,13}/.exec(h.texto) || [])[0] })
  });

  const DOC = { c1: ['Cédula por primera vez', 5], cr: ['Cédula, renovación o duplicado', 16], p: ['Pasaporte', 90], pm: ['Pasaporte, adulto mayor', 45] };
  P({
    id: 'cedula-y-pasaporte', prioridad: 13, titulo: 'Costo de la cédula y el pasaporte', tituloCorto: 'Cédula y pasaporte', corto: 'Para una persona o toda la familia.',
    desc: 'Calcula cuánto cuesta sacar la cédula o el pasaporte en Ecuador para todas las personas de tu familia.',
    fuentes: [F_RC], ayuda: 'La primera cédula cuesta 5 dólares y la renovación, 16. El pasaporte cuesta 90 y la mitad para adultos mayores. Las personas con discapacidad desde 30% no pagan el pasaporte. Confirma el valor al sacar el turno en el Registro Civil.',
    campos: [num('c1', 'Cédulas por primera vez', 0), num('cr', 'Cédulas a renovar', 2), num('p', 'Pasaportes', 2), num('pm', 'Pasaportes de adultos mayores', 0)],
    calcular(v) { const t = Object.entries(DOC).reduce((a, [k, x]) => a + entero(v[k]) * x[1], 0); return salida('Total', t, Object.entries(DOC).filter(([k]) => entero(v[k])).map(([k, x]) => [`${x[0]} (${entero(v[k])})`, entero(v[k]) * x[1]]), t ? `Necesitas <strong>${$f(t)}</strong>.` : 'Pon cuántos documentos necesitas.'); },
    claves: [/pasaporte|(sacar|renovar|costo).*cedula/]
  });

  const DIA = d => d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
  P({
    id: 'feriados', prioridad: 12, titulo: 'Feriados en Ecuador 2027', corto: 'Próximo feriado, puentes y traslados.',
    desc: 'Mira todos los feriados nacionales de Ecuador con sus traslados y cuánto falta para el próximo.',
    fuentes: [F.feriados], ayuda: 'Son 11 días libres. Si un feriado cae martes pasa al lunes; si cae miércoles o jueves, al viernes; si cae sábado, al viernes, y si cae domingo, al lunes. No se mueven Año Nuevo, Carnaval, Viernes Santo ni Navidad. La lista de 2027 coincide con la oficial; la de otros años sale de aplicar esa regla. No incluye los feriados locales de cada cantón.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 2027 || y > 2030) return error('Pon un año entre 2027 y 2030.'); const L = feriados(y), h = new Date(); h.setHours(0, 0, 0, 0); const p = L.find(x => x[0] >= h) || L[0], l = L.filter(x => [1, 5].includes(x[0].getDay())).length; return salida(p[0] >= h ? 'Próximo feriado' : 'Primer feriado', DIA(p[0]), L.map(x => [x[1], DIA(x[0]), 'texto']), [`${p[1]}${p[0] >= h ? `: faltan <strong>${dias(h, p[0])} días</strong>` : ''}.`, `En ${y} hay ${l} días libres que caen lunes o viernes.`], { f: 'texto' }); },
    claves: [/feriado|carnaval|semana santa|puente/]
  });

  P({
    id: 'dias-habiles', prioridad: 14, titulo: 'Días hábiles en Ecuador', corto: 'Sin fines de semana ni feriados.',
    desc: 'Cuenta los días hábiles entre dos fechas, con los feriados nacionales de Ecuador y sus traslados.',
    fuentes: [F.feriados], ayuda: 'No cuenta sábados, domingos ni feriados nacionales, con sus traslados. Los feriados de cada cantón no están incluidos.',
    campos: [dt('a', 'Desde', '2027-02-01'), dt('b', 'Hasta', '2027-02-26')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.'); const M = new Map(); for (let y = a.getFullYear(); y <= b.getFullYear(); y++) feriados(y).forEach(x => M.set(+x[0], x[1])); let k = 0; const N = []; for (let d = a; d <= b; d = mas(d, 1)) { if (d.getDay() % 6 === 0) continue; if (M.has(+d)) N.push(M.get(+d)); else k++; } return salida('Días hábiles', k, [['Días corridos', dias(a, b) + 1, 'num'], ['Feriados que caen en día hábil', N.length, 'num'], N.length && ['Cuáles', N.join(', '), 'texto']], `Del ${fecha(a)} al ${fecha(b)}, contando los dos, hay <strong>${k} días hábiles</strong>.`, { f: 'num', u: 'días' }); },
    claves: [/dias habiles|dias laborables/]
  });

  P({
    id: 'bono-desarrollo-humano', prioridad: 13, titulo: 'Bono de Desarrollo Humano: cuánto se cobra', tituloCorto: 'Bono de Desarrollo Humano', corto: 'Base de 55 más un extra por hijo.',
    desc: 'Calcula cuánto cobra una familia con el Bono de Desarrollo Humano y su componente variable según la edad de los hijos.',
    fuentes: [{ t: 'El Universo: componente variable del bono', url: 'https://www.eluniverso.com/noticias/ecuador/quienes-pueden-acceder-al-bono-de-desarrollo-humano-de-componente-variable-nota/' }, { t: 'Expreso: cómo influye el número de hijos', url: 'https://www.expreso.ec/actualidad/influye-numero-hijos-monto-bono-desarrollo-humano-239167.html' }], ayuda: 'La base es de 55 dólares por mes. Con el componente variable se suman 30, 27 y 24,30 dólares por el primer, segundo y tercer hijo menor de 5 años, y 10, 9 y 8,10 por los de 5 a 18. El total no pasa de 150. El Ministerio de Desarrollo Humano decide quién entra según el Registro Social.',
    campos: [num('a', 'Hijos menores de 5 años', 1), num('b', 'Hijos de 5 a 18 años', 1)],
    calcular(v) { const s = (k, L) => L.slice(0, entero(k)).reduce((x, y) => x + y, 0), a = s(v.a, [30, 27, 24.3]), b = s(v.b, [10, 9, 8.1]), t = Math.min(150, 55 + a + b); return salida('Bono por mes', t, [['Base', 55], ['Por menores de 5', a], ['Por hijos de 5 a 18', b], ['Por año', t * 12]], [`La familia cobraría <strong>${$f(t)}</strong> por mes si está habilitada.`, 'El trámite es gratis: nadie puede pedirte dinero para inscribirte.']); },
    claves: [/\bbono\b|desarrollo humano|\bmies\b/]
  });

  P({
    id: 'salarios-basicos-a-dolares', prioridad: 15, titulo: 'Salarios básicos a dólares', tituloCorto: 'De SBU a dólares', corto: 'Para multas, tasas, créditos y sanciones.',
    desc: 'Convierte una cantidad o un porcentaje de salarios básicos a dólares con el valor de 2027 y el de años anteriores.',
    fuentes: [F.sbu, F.sbuHist], ayuda: `Muchas leyes fijan montos en salarios básicos unificados (SBU). En 2027 uno vale ${$f(D.sbu)}. Para un hecho de otro año, elige el valor de ese año.`,
    campos: [num('m', 'Cantidad', 3), op('q', 'La cantidad está en', 's', [['s', 'Salarios básicos'], ['p', 'Porcentaje de un salario básico'], ['d', 'Dólares, para pasar a salarios']]), op('y', 'Año', '2027', Object.entries(D.historia).reverse().map(([y, x]) => [y, `${y} (${$f(x)})`]))],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const s = D.historia[v.y]; if (v.q === 'd') return salida('En salarios básicos', v.m / s, [['En porcentaje', v.m / s * 100, 'pct'], ['Valor de cada uno', s]], `${$f(v.m)} son <strong>${n(v.m / s)}</strong> salarios básicos de ${v.y}.`, { f: 'num', u: 'SBU' }); const x = v.q === 'p' ? s * v.m / 100 : s * v.m; return salida('En dólares', x, [['Valor del salario básico', s], ['Con el valor de 2027', x / s * D.sbu]], `Son <strong>${$f(x)}</strong>.`); },
    claves: [/salarios? basicos? (a|en) dolar|\d+ (sbu|salarios basicos)/], desdeTexto: h => ({ m: primero(h) })
  });

  const NOT = { pod: ['Poder general o especial', 12], fir: ['Reconocimiento de firma, cada una', 3], jur: ['Declaración juramentada', 5], sal: ['Permiso de salida del país, cada hijo', 5], div: ['Divorcio por mutuo acuerdo', 39], tes: ['Testamento abierto', 120], tec: ['Testamento cerrado', 100] };
  P({
    id: 'tarifas-notariales', prioridad: 14, titulo: 'Cuánto cobra una notaría en Ecuador', tituloCorto: 'Tarifas de notaría', corto: 'Poder, firma, divorcio y permiso de salida.',
    desc: 'Calcula cuánto cuesta en la notaría un poder, un reconocimiento de firma, un permiso de salida del país o un divorcio.',
    fuentes: [F.notaria, F.sbu], ayuda: `Las tarifas son un porcentaje del salario básico y las fija el Consejo de la Judicatura: 12% un poder de una persona, 3% cada firma, 5% una declaración juramentada o el permiso de salida de cada hijo y 39% un divorcio. Se suma 15% de IVA. En actos que firma solo una persona adulta mayor suele haber exoneración. Las escrituras de compraventa tienen una tabla aparte según el precio.`,
    campos: [op('q', 'Trámite', 'sal', Object.entries(NOT).map(([k, x]) => [k, x[0]])), num('k', 'Cantidad', 1), siNo('i', '¿Sumar IVA?', 'si')],
    calcular(v) { const [t, p] = NOT[v.q], k = Math.max(1, entero(v.k)), b = D.sbu * p / 100 * k, i = v.i === 'si' ? b * 0.15 : 0; return salida('Pagas en la notaría', b + i, [['Tarifa', b], i && ['IVA', i], ['Porcentaje del salario básico', p, 'pct']], `${t}: <strong>${$f(b + i)}</strong>. Pide siempre la factura.`); },
    claves: [/notari|\bpoder\b|divorcio|permiso de salida|testamento/], desdeTexto: h => ({ q: /divorc/.test(h.texto) ? 'div' : /testament/.test(h.texto) ? 'tes' : /poder/.test(h.texto) ? 'pod' : /firma/.test(h.texto) ? 'fir' : undefined })
  });
})();
