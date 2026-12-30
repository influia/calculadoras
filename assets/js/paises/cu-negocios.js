/* Cuba: trabajo por cuenta propia y mipymes */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util;
  const { $f, n, usd, D, F, entero, pos, porTramos, neto, error, salida, R, din, pct, num, dol, op, siNo, tasa, COR, primero } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  N({
    id: 'impuestos-cuenta-propia', prioridad: 14, titulo: 'Impuestos por mes del trabajador por cuenta propia', tituloCorto: 'Impuestos de cuenta propia', corto: 'Ventas, adelanto y seguridad social.',
    desc: 'Calcula lo que paga cada mes un trabajador por cuenta propia: impuesto sobre las ventas, adelanto de ingresos personales y seguridad social.',
    fuentes: [F.mipymes, F.presupuesto, F.segSocial], ayuda: 'En el régimen general se paga 10% sobre las ventas o los servicios y un adelanto de 5% del impuesto sobre ingresos personales. Descontamos 3,260 pesos antes del adelanto, como en 2026: en 2027 ese mínimo puede subir. La seguridad social es 20% de la base que elijas, que desde enero de 2027 no puede ser menor que el salario mínimo. El régimen simplificado tiene otras cuentas.',
    campos: [din('v', 'Ventas o servicios del mes', 60000), din('b', 'Base de seguridad social', 3210), num('e', 'Empleados', 0), din('s', 'Salario por empleado', 8000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe tus ventas del mes.'); const a = v.v * 0.1, b = pos(v.v - 3260) * 0.05, c = Math.max(D.minimo, pos(v.b)) * 0.2, d = entero(v.e) * pos(v.s) * 0.05, t = a + b + c + d; return salida('Pagas por mes', t, [['Ventas o servicios, 10%', a], ['Adelanto de ingresos personales, 5%', b], ['Seguridad social, 20% de la base', c], d && ['Fuerza de trabajo, 5%', d], ['Sobre tus ventas', t / v.v * 100, 'pct']], [`De ${$f(v.v)} de ventas, <strong>${$f(t)}</strong> van a la ONAT.`, 'Faltan los costos de tu negocio y la declaración anual.'], { barra: [['Ventas', a, COR.a], ['Adelanto', b, COR.c], ['Seguridad social', c, COR.d], ['Empleados', d, COR.e]] }); },
    claves: [/cuenta ?propi|\btcp\b/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'seguridad-social-cuenta-propia', prioridad: 15, titulo: 'Seguridad social por cuenta propia: cuánto pagar', tituloCorto: 'Seguridad social propia', corto: '20% de la base que elijas, y la pensión que deja.',
    desc: 'Mira cuánto pagas por mes según la base de contribución que elijas y qué pensión te daría con 30 años.',
    fuentes: [F.segSocial, F.pension], ayuda: 'Desde el 1 de enero de 2027 la base no puede ser menor que el salario mínimo, 3,210 pesos. Pagas 20%. Las mujeres desde los 60 años y los hombres desde los 65 pueden pedir no pagar. Una base más alta sube la pensión futura, el subsidio por enfermedad y la licencia de maternidad.',
    campos: [din('b', 'Base que eliges', 10000)],
    calcular(v) { const b = Math.max(D.minimo, pos(v.b)); return salida('Pagas por mes', b * 0.2, [['Base que se usa', b], ['Por año', b * 2.4], ['Pensión con 30 años, a valores de hoy', b <= 14535 ? b * 0.6 : (14535 + Math.min(b - 14535, 14535) * 0.6) * 0.6], ['Pago con la base mínima', D.minimo * 0.2]], [`Con una base de ${$f(b)} pagas <strong>${$f(b * 0.2)}</strong>.`, pos(v.b) < D.minimo ? 'La base que pusiste es menor que la mínima, así que usamos 3,210.' : '']); },
    claves: [/seguridad social|base de contribucion/], desdeTexto: h => ({ b: primero(h) })
  });

  N({
    id: 'regimen-simplificado', prioridad: 14, titulo: 'Régimen simplificado o general', tituloCorto: 'Régimen simplificado', corto: '¿Tus ingresos entran en el límite?',
    desc: 'Mira si tus ingresos del año entran en el límite del régimen simplificado de 2027 y cuánto te queda.',
    fuentes: [F.noEstatal, F.reforma], ayuda: 'Desde 2027 el límite del régimen simplificado sube a 600,000 pesos de ingresos brutos por año. Las cuotas nuevas no estaban publicadas al 30 de diciembre de 2026, por eso no las calculamos. Pide a la ONAT que te diga en cuál quedas.',
    campos: [din('v', 'Ingresos brutos por mes', 45000), num('k', 'Meses que trabajas en el año', 12, 'meses')],
    calcular(v) { if (!(v.v > 0 && v.k > 0)) return error('Completa los ingresos y los meses.'); const x = v.v * Math.min(12, v.k), d = 600000 - x; return salida(d >= 0 ? 'Te quedan antes del límite' : 'Te pasas del límite por', Math.abs(d), [['Ingresos del año', x], ['Límite de 2027', 600000], ['Máximo por mes para no pasarte', 600000 / Math.min(12, v.k)]], d >= 0 ? 'Con esos ingresos entras en el régimen simplificado.' : 'Con esos ingresos te toca el régimen general.'); },
    claves: [/simplificado|regimen/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'costo-empleado', prioridad: 13, titulo: 'Cuánto cuesta un empleado en una mipyme', tituloCorto: 'Costo de un empleado', corto: 'Salario, seguridad social y vacaciones.',
    desc: 'Calcula el costo por mes de contratar a alguien, con la contribución, el impuesto por la fuerza de trabajo y las vacaciones.',
    fuentes: [F.mipymes, F.presupuesto], ayuda: 'La empresa paga 14% de seguridad social y 5% de impuesto por la utilización de la fuerza de trabajo. Además conviene guardar 9.09% para las vacaciones. Al empleado se le retiene su parte.',
    campos: [din('s', 'Salario por mes', 25000), num('k', 'Empleados', 1)],
    calcular(v) { const k = entero(v.k); if (!(v.s > 0 && k)) return error('Completa el salario y cuántos son.'); const a = v.s * 0.14, b = v.s * 0.05, c = v.s * 0.0909, t = v.s + a + b + c; return salida('Te cuesta por mes', t * k, [['Salario', v.s * k], ['Seguridad social, 14%', a * k], ['Fuerza de trabajo, 5%', b * k], ['Reserva para vacaciones', c * k], ['El empleado cobra', neto(v.s).t]], `Cada peso de salario te cuesta <strong>${n(t / v.s)} pesos</strong>.`, { barra: [['Salario', v.s, COR.a], ['Seguridad social', a, COR.d], ['Fuerza de trabajo', b, COR.b], ['Vacaciones', c, COR.c]] }); },
    claves: [/(costo|cuesta|contratar).*(emplead|trabajador)|mipyme.*emplead/], desdeTexto: h => ({ s: primero(h) })
  });

  N({
    id: 'ganancia-mipyme', prioridad: 14, titulo: 'Cuánto gana de verdad una mipyme', tituloCorto: 'Ganancia de una mipyme', corto: 'De las ventas a lo que queda.',
    desc: 'Resta costos e impuestos a las ventas de una mipyme y mira cuánto queda después del impuesto sobre utilidades de 2027.',
    fuentes: [F.noEstatal, F.mipymes, F.reforma], ayuda: 'Se paga 10% sobre las ventas o servicios y 1% de contribución territorial. El impuesto sobre utilidades baja de 35% a 30% en 2027. Puede haber exenciones para negocios nuevos, producción de alimentos y otras actividades: aquí no las contamos.',
    campos: [din('v', 'Ventas del mes', 2000000), din('c', 'Mercancía y materiales', 1200000), din('s', 'Salarios', 200000), din('o', 'Renta, transporte y otros gastos', 120000), pct('u', 'Impuesto sobre utilidades', 30)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe las ventas.'); const a = v.v * 0.1, t = v.v * 0.01, e = pos(v.s) * 0.19, u = v.v - pos(v.c) - pos(v.s) - pos(v.o) - a - t - e, i = pos(u) * pos(v.u) / 100, q = u - i; return salida(q >= 0 ? 'Le queda por mes' : 'Pierde por mes', Math.abs(q), [['Impuesto sobre ventas', a], ['Contribución territorial', t], ['Cargas sobre los salarios', e], ['Ganancia antes de utilidades', u], ['Impuesto sobre utilidades', i], ['Margen sobre las ventas', q / v.v * 100, 'pct']], q >= 0 ? `De cada 100 pesos vendidos quedan <strong>${n(q / v.v * 100, 1)}</strong>.` : 'Con esos números el negocio pierde: revisa precios o costos.', q >= 0 ? { barra: [['Costos y salarios', pos(v.c) + pos(v.s) + pos(v.o), COR.d], ['Impuestos', a + t + e + i, COR.b], ['Queda', q, COR.a]] } : {}); },
    claves: [/mipyme|utilidades|ganancia.*negocio/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'dividendos-mipyme', prioridad: 14, titulo: 'Impuesto por los dividendos de una mipyme', tituloCorto: 'Dividendos de socios', corto: 'De 3% a 20%, desde 2027.',
    desc: 'Calcula el impuesto que paga un socio de mipyme por los dividendos que recibe, con la escala de 2027.',
    fuentes: [F.reforma, F.noEstatal], ayuda: 'La escala de 2027 va por tramos: 3% hasta 100,000 pesos, 5% hasta 200,000, 10% hasta 350,000, 15% hasta 650,000 y 20% de ahí en adelante. Los adelantos llevan una retención de 5%. La ley se aprobó en diciembre de 2026 y faltaba su publicación completa.',
    campos: [din('u', 'Utilidad para repartir', 1500000), pct('p', 'Tu parte', 50), din('a', 'Retenciones que ya te hicieron', 0)],
    calcular(v) { const x = pos(v.u) * pos(v.p) / 100; if (!x) return error('Completa la utilidad y tu parte.'); const i = porTramos(x, D.dividendos); return salida('Recibes, después del impuesto', x - i, [['Tus dividendos', x], ['Impuesto', i], ['Porcentaje real', i / x * 100, 'pct'], pos(v.a) && ['Te falta pagar', i - v.a]], `Por ${$f(x)} pagas <strong>${$f(i)}</strong>.`); },
    claves: [/dividendo|socio/], desdeTexto: h => ({ u: primero(h), p: h.pct })
  });

  N({
    id: 'gastos-sin-factura', prioridad: 13, titulo: 'Cuánto te cuestan los gastos sin factura', tituloCorto: 'Gastos sin factura', corto: 'La regla del 80% justificado.',
    desc: 'Mira cuánto más impuesto pagas si no guardas las facturas de tu negocio.',
    fuentes: [F.mipymes], ayuda: 'Un trabajador por cuenta propia puede restar sus gastos si justifica con documentos al menos 80%. Si no llega, solo le aceptan lo que pueda probar. Usamos la escala anual de 2027.',
    campos: [din('i', 'Ingresos del año', 900000), din('g', 'Gastos del año', 550000), pct('p', 'Parte con factura o comprobante', 50)],
    calcular(v) { if (!(v.i > 0 && v.g > 0)) return error('Completa los ingresos y los gastos.'); const p = Math.min(100, pos(v.p)), ok = p >= 80, a = porTramos(pos(v.i - v.g), D.rentaAnual), b = porTramos(pos(v.i - (ok ? v.g : v.g * p / 100)), D.rentaAnual); return salida('Pagas de más', b - a, [['Impuesto con todo justificado', a], ['Impuesto con lo que tienes', b], ['Comprobantes que te faltan para el 80%', pos(v.g * (0.8 - p / 100))]], ok ? 'Tienes al menos 80% justificado: puedes restar todos los gastos.' : `Guardar comprobantes te ahorraría <strong>${$f(b - a)}</strong> en el año.`); },
    claves: [/factura|comprobante|gastos.*(justific|deduc)/]
  });

  N({
    id: 'precio-con-dolar', prioridad: 14, titulo: 'Precio de venta de mercancía importada', tituloCorto: 'Precio con el dólar', corto: 'Del costo en dólares al precio en pesos.',
    desc: 'Pasa el costo en dólares de tu mercancía a un precio de venta en pesos, con flete, impuesto y ganancia.',
    fuentes: [F.toque, F.mipymes], ayuda: 'Calculamos el costo en pesos con el dólar al que vas a reponer, no con el que compraste. El 10% del impuesto sobre ventas se cobra sobre el precio final, por eso dividimos en vez de sumar.',
    campos: [dol('c', 'Costo por unidad', 5), dol('f', 'Flete y otros gastos por unidad', 1), tasa('k', 'Dólar para reponer'), pct('g', 'Ganancia que quieres, sobre el precio', 20), pct('i', 'Impuesto sobre ventas', 10)],
    calcular(v) { const d = 1 - (pos(v.g) + pos(v.i)) / 100; if (!(v.c > 0 && v.k > 0)) return error('Completa el costo y el dólar.'); if (d <= 0) return error('La ganancia y el impuesto juntos no pueden llegar a 100%.'); const c = (v.c + pos(v.f)) * v.k, p = c / d; return salida('Precio de venta', p, [['Costo en pesos', c], ['Impuesto', p * pos(v.i) / 100], ['Tu ganancia', p * pos(v.g) / 100], ['Si el dólar sube 5%', p * 1.05]], `Vende cada unidad a <strong>${$f(p)}</strong> o más.`); },
    claves: [/precio.*(venta|import|dolar)|importad/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'reponer-mercancia', prioridad: 13, titulo: '¿Tu venta alcanza para reponer la mercancía?', tituloCorto: 'Reponer mercancía', corto: 'Cuando el costo sube antes de volver a comprar.',
    desc: 'Mira si lo que ganaste alcanza para comprar la misma cantidad al precio nuevo.',
    fuentes: [F.inflacion], ayuda: `Con una inflación oficial de ${n(D.inflacionMes)}% en un solo mes, vender con ganancia no asegura poder reponer. Pon lo que pagaste, lo que cuesta ahora y a cuánto vendiste.`,
    campos: [num('q', 'Unidades vendidas', 50), din('c', 'Costo cuando compraste', 4000), din('v', 'Precio al que vendiste', 5200), din('r', 'Costo para reponer hoy', 4700), pct('i', 'Impuesto sobre ventas', 10)],
    calcular(v) { if (!(v.q > 0 && v.v > 0 && v.r > 0)) return error('Completa las cantidades y los precios.'); const e = v.q * v.v * (1 - pos(v.i) / 100), u = Math.floor(e / v.r), s = e - v.q * v.r; return salida(s >= 0 ? 'Después de reponer te quedan' : 'Para reponer te faltan', Math.abs(s), [['Entró, menos impuesto', e], ['Reponer cuesta', v.q * v.r], ['Puedes comprar', u, 'num', 'unidades'], ['Ganancia que parecía', e - v.q * pos(v.c)]], s >= 0 ? 'Alcanza para reponer y te queda ganancia.' : `Solo alcanza para <strong>${n(u)}</strong> unidades: el precio de venta quedó corto.`); },
    claves: [/reponer|mercancia/]
  });

  N({
    id: 'costo-de-un-plato', prioridad: 13, titulo: 'Cuánto cobrar por un plato de comida', tituloCorto: 'Precio de un plato', corto: 'Ingredientes, gas, trabajo y ganancia.',
    desc: 'Calcula el costo de un plato para tu paladar, cafetería o venta de comida y a cuánto venderlo.',
    fuentes: [F.mipymes], ayuda: 'Una guía común en gastronomía es que los ingredientes no pasen de un tercio del precio. Actualiza los costos seguido: con la inflación actual un precio de hace dos meses puede estar viejo.',
    campos: [din('i', 'Ingredientes por plato', 450), din('e', 'Envase, gas y electricidad por plato', 80), din('f', 'Salarios y gastos fijos del mes', 90000), num('k', 'Platos por mes', 600), pct('g', 'Ganancia que quieres, sobre el precio', 20), pct('t', 'Impuesto sobre ventas', 10)],
    calcular(v) { const d = 1 - (pos(v.g) + pos(v.t)) / 100; if (!(v.i > 0 && v.k > 0)) return error('Completa los ingredientes y los platos por mes.'); if (d <= 0) return error('La ganancia y el impuesto juntos no pueden llegar a 100%.'); const c = v.i + pos(v.e) + pos(v.f) / v.k, p = c / d; return salida('Véndelo a', p, [['Costo del plato', c], ['Ingredientes sobre el precio', v.i / p * 100, 'pct'], ['Ganancia por plato', p * pos(v.g) / 100], ['Ganancia por mes', p * pos(v.g) / 100 * v.k]], `Por debajo de <strong>${$f(c / (1 - pos(v.t) / 100))}</strong> pierdes dinero.`); },
    claves: [/plato|comida.*vender|paladar|cafeteria/]
  });

  N({
    id: 'renta-de-habitacion', prioridad: 13, titulo: 'Cuánto ganas rentando una habitación', tituloCorto: 'Renta a turistas', corto: 'Noches, limpieza, comisión e impuesto.',
    desc: 'Calcula lo que te queda por rentar una habitación o casa a visitantes, en dólares y en pesos.',
    fuentes: [F.mipymes, F.toque], ayuda: 'Restamos la comisión de la plataforma o del gestor, los gastos por estancia y 10% de impuesto sobre los servicios. Falta la declaración anual y la cuota que fije tu municipio.',
    campos: [dol('p', 'Precio por noche', 25), num('q', 'Noches rentadas en el mes', 12, 'noches'), pct('c', 'Comisión', 15), dol('g', 'Gastos por noche: desayuno, limpieza, luz', 5), tasa()],
    calcular(v) { if (!(v.p > 0 && v.q > 0 && v.k > 0)) return error('Completa el precio y las noches.'); const b = v.p * v.q, x = b * (1 - pos(v.c) / 100 - 0.1) - pos(v.g) * v.q; return salida('Te quedan por mes', usd(x), [['En pesos', x * v.k], ['Entran', usd(b), 'texto'], ['Comisión', usd(b * pos(v.c) / 100), 'texto'], ['Impuesto, 10%', usd(b * 0.1), 'texto'], ['Gastos', usd(pos(v.g) * v.q), 'texto'], ['Por noche', usd(x / v.q), 'texto']], `De cada noche te quedan <strong>${usd(x / v.q)}</strong>.`, { f: 'texto' }); },
    claves: [/rent(o|a|ar|ando).*(habitacion|casa|cuarto|turist)|hostal|airbnb/], desdeTexto: h => ({ p: primero(h) })
  });

  N({
    id: 'punto-de-equilibrio', prioridad: 13, titulo: 'Cuánto tienes que vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Las ventas que cubren tus gastos.',
    desc: 'Calcula cuántas unidades por mes y por día tienes que vender para cubrir los gastos de tu negocio.',
    fuentes: [F.mipymes], ayuda: 'Los gastos fijos son los que pagas aunque no vendas: renta del local, salarios, internet, cuotas. Al precio le quitamos 10% de impuesto sobre ventas.',
    campos: [din('f', 'Gastos fijos por mes', 80000), din('p', 'Precio de venta', 600), din('c', 'Costo por unidad', 350), pct('i', 'Impuesto sobre ventas', 10), num('d', 'Días que abres por mes', 26, 'días')],
    calcular(v) { const m = pos(v.p) * (1 - pos(v.i) / 100) - pos(v.c); if (!(v.f > 0 && v.p > 0)) return error('Completa los gastos y el precio.'); if (m <= 0) return error('Con ese precio pierdes en cada venta. Súbelo o baja el costo.'); const q = Math.ceil(v.f / m); return salida('Tienes que vender', q, [['Por día', q / Math.max(1, pos(v.d)), 'num', 'unidades'], ['En pesos', q * v.p], ['Te deja cada una', m]], `Desde la unidad <strong>${n(q + 1)}</strong> empiezas a ganar.`, { f: 'num', u: 'unidades' }); },
    claves: [/equilibrio|no perder/]
  });
})();
