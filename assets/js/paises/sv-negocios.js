/* El Salvador: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, renta, planilla, patronal, diasAguinaldo, pago, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));
  const SM = D.sm.comercio[1];
  /* Costo de un empleado por año, sin indemnización */
  const costo = (s, y, k) => { const p = patronal(s), w = s * 0.15, a = s / 30 * diasAguinaldo(y), q = s <= D.topeQ25 ? s / 2 : 0, i = k >= 10 ? s * 0.01 : 0, aw = w * D.afpPat / 100; return { p, w: w + aw, a, q, i, t: (s + p.isss + p.afp + i) * 12 + a + w + aw + q }; };

  N({
    id: 'costo-empleado', prioridad: 10, titulo: 'Cuánto cuesta un empleado en El Salvador', tituloCorto: 'Costo de un empleado', corto: 'Salario, ISSS, AFP y prestaciones.',
    desc: 'Calcula el costo real de un empleado por mes: cuotas patronales, INCAF, aguinaldo, vacación y Quincena 25.',
    fuentes: [F.patronal, F.incaf, F.q25, F.aguinaldo], ayuda: 'La empresa paga 7.5% al ISSS, con tope de 1,000 dólares de salario, y 8.75% a la AFP. Con 10 empleados o más se suma 1% para el INCAF. Al año se agregan el aguinaldo, el 30% de la vacación y, desde enero de 2027, la Quincena 25 para salarios de hasta 1,500 dólares. La indemnización va aparte porque solo se paga si despides.',
    campos: [din('s', 'Salario por mes', 500), num('y', 'Años en la empresa', 1, 'años'), num('k', 'Empleados en total', 3)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe el salario.'); const c = costo(v.s, pos(v.y), entero(v.k)); return salida('Costo promedio por mes', c.t / 12, [['Salario', v.s], ['ISSS patronal', c.p.isss], ['AFP patronal', c.p.afp], c.i && ['INCAF', c.i], ['Aguinaldo, por mes', c.a / 12], ['Recargo de vacación, por mes', c.w / 12], c.q && ['Quincena 25, por mes', c.q / 12], ['Sobre el salario', (c.t / 12 / v.s - 1) * 100, 'pct'], ['Si quieres guardar para indemnización', v.s / 12]], `Un salario de ${$f(v.s)} te cuesta cerca de <strong>${$f(c.t / 12)}</strong> por mes.`, { barra: [['Salario', v.s, COR.a], ['ISSS, AFP e INCAF', c.p.isss + c.p.afp + c.i, COR.b], ['Prestaciones', (c.a + c.w + c.q) / 12, COR.c]] }); },
    claves: [/cuesta.*empleado|costo.*(empleado|laboral)|contratar|patronal/], desdeTexto: h => ({ s: primero(h) })
  });

  N({
    id: 'planilla-de-enero', prioridad: 14, titulo: 'Quincena 25: cuánto debe reservar tu negocio', tituloCorto: 'Quincena 25 del negocio', corto: 'Para pagar del 15 al 25 de enero.',
    desc: 'Calcula cuánto dinero necesita tu empresa para la Quincena 25 y cuánto apartar cada mes.',
    fuentes: [F.q25, F.q25b], ayuda: 'Desde enero de 2027 la pagan todas las empresas privadas a quienes ganan hasta 1,500 dólares. Es medio salario básico, sin cuotas de ISSS ni AFP. Quien tiene menos de un año recibe la parte proporcional: aquí se cuentan todos con el año completo.',
    campos: [num('k', 'Empleados que ganan hasta $1,500', 5), din('s', 'Salario básico promedio', 480)],
    calcular(v) { const k = entero(v.k); if (!(k && v.s > 0)) return error('Completa los datos.'); if (v.s > D.topeQ25) return error('El promedio pasa de 1,500 dólares: cuenta solo a quienes ganan hasta ese monto.'); const t = v.s / 2 * k; return salida('Necesitas en enero', t, [['Por empleado', v.s / 2], ['Aparta por mes durante el año', t / 12], ['Junto con el salario de enero', t + v.s * k]], `Ten listos <strong>${$f(t)}</strong> antes del 25 de enero.`); },
    claves: [/quincena.*(empresa|negocio|empleados)/], desdeTexto: h => ({ s: primero(h) })
  });

  N({
    id: 'precio-de-venta', prioridad: 10, titulo: 'Precio de venta con IVA y ganancia', tituloCorto: 'Precio de venta', corto: 'Del costo al precio de la etiqueta.',
    desc: 'Calcula a cuánto vender un producto para ganar lo que quieres después de la comisión de la tarjeta y el IVA.',
    fuentes: [F.iva], ayuda: 'La ganancia es un porcentaje del precio sin IVA, no del costo. La comisión de la tarjeta se calcula sobre el total con IVA. Si no estás inscrito en IVA, elige No.',
    campos: [din('c', 'Costo del producto', 10), pct('g', 'Ganancia que quieres', 30), pct('t', 'Comisión de tarjeta', 4), siNo('i', '¿Cobras IVA de 13%?', 'si')],
    calcular(v) { const k = v.i === 'si' ? 1.13 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k; if (!(v.c > 0)) return error('Escribe el costo.'); if (q <= 0) return error('La ganancia y la comisión suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k; return salida('Precio al público', p, [['Precio sin IVA', b], ['IVA', p - b], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda de ganancia', b * pos(v.g) / 100], ['Recargo sobre el costo', (b / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${$f(p)}</strong>.`, { barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Tarjeta', p * pos(v.t) / 100, COR.d], ['IVA', p - b, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'comision-tarjetas', prioridad: 11, titulo: 'Comisión por cobrar con tarjeta', tituloCorto: 'Comisión de tarjeta', corto: 'Cuánto te depositan por cada venta.',
    desc: 'Calcula cuánto te depositan de una venta con tarjeta: comisión, su IVA y el anticipo del 2%.',
    fuentes: [F.ret, F.iva], ayuda: 'Pon la comisión de tu contrato: cambia según el banco o la aplicación. El 4% es un ejemplo. La comisión lleva 13% de IVA. Si estás inscrito en IVA te descuentan también 2% de la venta como anticipo, que después restas en tu declaración del mes.',
    campos: [din('m', 'Venta, con IVA', 100), pct('c', 'Comisión', 4), siNo('i', '¿Estás inscrito en IVA?', 'si'), num('k', 'Ventas como esta por mes', 100)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const x = v.m * pos(v.c) / 100, i = x * 0.13, a = v.i === 'si' ? v.m / 1.13 * 0.02 : 0, t = v.m - x - i - a; return salida('Te depositan', t, [['Comisión', x], ['IVA de la comisión', i], a && ['Anticipo de IVA, lo recuperas', a], ['Costo por mes', (x + i) * pos(v.k)]], `De ${$f(v.m)} te depositan <strong>${$f(t)}</strong>.`); },
    claves: [/comision.*tarjeta|\bpos\b|cobrar con tarjeta/], desdeTexto: h => ({ m: primero(h), c: h.pct })
  });

  N({
    id: 'tarifa-freelance', prioridad: 12, titulo: 'Cuánto cobrar por hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con renta, gastos y tiempo sin cobrar.',
    desc: 'Calcula tu tarifa por hora para llegar al ingreso que quieres, contando renta, gastos y ahorro propio.',
    fuentes: [F.rentaAnual, F.ret], ayuda: 'Suma lo que quieres recibir, tus gastos, lo que guardas para tu salud y tu retiro, y el impuesto sobre la renta del año. Se divide entre las horas que de verdad cobras. El IVA va aparte. Las empresas te retienen 10%, que es un adelanto de esa renta.',
    campos: [din('m', 'Quieres recibir por mes', 900), din('a', 'Para salud y retiro por mes', 100), din('g', 'Gastos de trabajo por mes', 120), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas')],
    calcular(v) { const H = pos(v.h) * pos(v.w); if (!(v.m > 0 && H)) return error('Completa el ingreso y las horas.'); const g = pos(v.g) * 12, q = (v.m + pos(v.a)) * 12; let a = q, b = q * 3 + g; for (let i = 0; i < 60; i++) { const x = (a + b) / 2; if (x - g - renta(pos(x - g), 'anual').x < q) a = x; else b = x; } return salida('Cobra por hora', b / H, [['Facturación por mes, sin IVA', b / 12], ['Renta por mes', renta(pos(b - g), 'anual').x / 12], ['Por día de 8 horas', b / H * 8], ['Con IVA, por hora', b / H * 1.13]], `Cobra por lo menos <strong>${$f(b / H)}</strong> la hora.`); },
    claves: [/freelance|cobrar por hora|tarifa/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'sueldo-o-factura', prioridad: 13, titulo: 'Planilla o servicios profesionales', tituloCorto: 'Planilla o servicios', corto: 'Qué pago equivale a tu salario.',
    desc: 'Compara un empleo en planilla contra cobrar por servicios y mira cuánto tendrías que cobrar para empatar.',
    fuentes: [F.descuentos, F.aguinaldo, F.q25, F.rentaAnual], ayuda: 'A la planilla se le suman aguinaldo, vacación, Quincena 25 y el 9% que entra en tu cuenta de AFP. Por servicios restamos tus gastos y la renta del año. No contamos el valor del seguro de salud ni de la indemnización, que solo tienes en planilla. Si cumples horario y recibes órdenes, puede ser una relación laboral aunque te pidan factura.',
    campos: [din('s', 'Salario en planilla', 800), din('f', 'Pago por servicios, por mes', 950), din('g', 'Gastos de trabajar por tu cuenta', 60)],
    calcular(v) {
      if (!(v.s > 0 && v.f > 0)) return error('Completa las dos ofertas.'); const p = planilla(v.s), a = p.neto + (v.s / 2 + v.s * 0.15 + (v.s <= D.topeQ25 ? v.s / 2 : 0)) / 12 + v.s * 0.09, neto = f => { const b = pos(f - pos(v.g)) * 12; return (b - renta(b, 'anual').x) / 12; }, y = neto(v.f), d = a - y; let lo = 0, hi = v.s * 4; for (let i = 0; i < 60; i++) { const x = (lo + hi) / 2; if (neto(x) < a) lo = x; else hi = x; }
      return salida(d >= 0 ? 'En planilla recibes más' : 'Por servicios recibes más', Math.abs(d), [['En planilla, con prestaciones, por mes', a], ['Por servicios, por mes', y], ['Pago que empata', hi]], `Para igualar ese salario tendrías que cobrar cerca de <strong>${$f(hi)}</strong> por mes, y pagar aparte tu seguro de salud.`);
    },
    claves: [/(salario|planilla|sueldo).*(servicio|factura)|factura.*(sueldo|planilla)/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  N({
    id: 'cuanto-tengo-que-vender', prioridad: 14, titulo: 'Cuánto tienes que vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Ventas por día para cubrir los gastos.',
    desc: 'Calcula las ventas mínimas para cubrir local, empleados, luz y cuotas, y llegar a la ganancia que buscas.',
    fuentes: [F.sm, F.patronal], ayuda: 'Los empleados se cuentan al salario mínimo de comercio, con cuotas patronales, aguinaldo, vacación y Quincena 25. El margen es lo que te queda de cada dólar vendido después de pagar la mercadería.',
    campos: [din('a', 'Local, luz y otros gastos fijos por mes', 400), num('e', 'Empleados con salario mínimo', 1), pct('g', 'Margen sobre la venta', 30), din('q', 'Ganancia que quieres por mes', 600), num('d', 'Días que abres por mes', 26, 'días')],
    calcular(v) { const g = pos(v.g) / 100, d = pos(v.d); if (!g || !d) return error('Completa el margen y los días.'); const e = entero(v.e) * costo(SM, 1, entero(v.e)).t / 12, f = pos(v.a) + e, t = (f + pos(v.q)) / g; return salida('Tienes que vender por mes', t, [['Por día', t / d], ['Solo para no perder', f / g], ['Costo de los empleados', e], ['Ventas por año', t * 12]], [`Necesitas vender <strong>${$f(t / d)}</strong> por día.`, t * 12 >= 5714.29 ? 'Con esas ventas tienes que estar inscrito en IVA.' : '']); },
    claves: [/cuanto.*vender|punto de equilibrio/], desdeTexto: h => ({ a: primero(h) })
  });

  N({
    id: 'inscribirse-en-iva', prioridad: 15, titulo: '¿Tengo que inscribirme en el IVA?', tituloCorto: 'Inscripción en IVA', corto: 'Desde $5,714.29 de ventas al año.',
    desc: 'Mira si tu negocio está obligado a inscribirse en el IVA según tus ventas y lo que tienes invertido.',
    fuentes: [F.excluidos], ayuda: 'Una persona con ventas de menos de 5,714.29 dólares en doce meses y con bienes por menos de 2,285.71 está excluida del IVA. Al pasar cualquiera de los dos límites tiene que inscribirse. Las sociedades se inscriben siempre. También puedes hacerlo por tu voluntad si tus clientes te piden crédito fiscal.',
    campos: [din('m', 'Ventas por mes', 450), din('a', 'Valor de tu mercadería y equipo', 1500)],
    calcular(v) { const t = pos(v.m) * 12, o = t >= 5714.29 || pos(v.a) >= 2285.71; return salida('¿Obligado?', o ? 'Sí' : 'Todavía no', [['Ventas en 12 meses', t], ['Límite de ventas', 5714.29], ['Límite de bienes', 2285.71], !o && ['Puedes vender por mes hasta', 5714.29 / 12]], o ? `Tienes que <strong>inscribirte</strong> y emitir documentos con IVA. Sobre tus ventas serían ${$f(pos(v.m) * 0.13)} por mes, menos el IVA de tus compras.` : 'Con esos números estás excluido. Revisa cada mes.', { f: 'texto' }); },
    claves: [/inscri.*iva|excluid/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'pago-a-cuenta', prioridad: 14, titulo: 'Pago a cuenta del mes', tituloCorto: 'Pago a cuenta', corto: '1.75% de tus ingresos.',
    desc: 'Calcula el pago a cuenta mensual de renta de tu negocio y cuánto adelantas en un año.',
    fuentes: [F.pagoCuenta], ayuda: 'Es un adelanto mensual del impuesto sobre la renta: 1.75% de los ingresos brutos, sin IVA. En la declaración anual se resta de lo que debes. Se declara junto con las retenciones, en los primeros diez días hábiles del mes siguiente.',
    campos: [din('m', 'Ingresos del mes, sin IVA', 5000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ingresos.'); const x = v.m * 0.0175; return salida('Pago del mes', x, [['En un año igual', x * 12], ['Ingresos del año', v.m * 12]], `Este mes adelantas <strong>${$f(x)}</strong> de renta.`); },
    claves: [/pago a cuenta/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'matricula-de-comercio', prioridad: 17, titulo: 'Matrícula de comercio: cuánto pagas', tituloCorto: 'Matrícula de comercio', corto: 'Según tu activo y tus locales.',
    desc: 'Calcula el costo de renovar cada año la matrícula de empresa y de establecimientos en el Registro de Comercio.',
    fuentes: [F.comercio], ayuda: 'Se renueva todos los años, en el mes de tu cumpleaños o en el de la inscripción de la sociedad. El derecho depende del activo del negocio y se suma un cobro por cada local. Si pagas tarde hay un recargo de 25%, 50% o 100% según el atraso. Con un activo de menos de 2,000 dólares no hay obligación.',
    campos: [din('a', 'Activo del negocio', 20000), num('k', 'Locales', 1), op('r', 'Atraso', '0', [['0', 'A tiempo'], ['25', 'Primer mes'], ['50', 'Segundo mes'], ['100', 'Tercer mes']])],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el activo.'); if (v.a < 2000) return salida('Pagas', 0, [], 'Con menos de 2,000 dólares de activo no es obligatoria.'); const b = v.a <= 57150 ? 91.43 : v.a <= 114286 ? 137.14 : v.a <= 228572 ? 228.57 : Math.min(11428.57, 228.57 + Math.ceil((v.a - 228572) / 100000) * 11.43), l = entero(v.k) * 34.29, r = (b + l) * (+v.r) / 100; return salida('Pagas', b + l + r, [['Matrícula de empresa', b], ['Locales', l], r && ['Recargo', r], ['Por mes', (b + l + r) / 12]], `La renovación cuesta <strong>${$f(b + l + r)}</strong>.`); },
    claves: [/matricula de (comercio|empresa)|registro de comercio/], desdeTexto: h => ({ a: primero(h) })
  });

  N({
    id: 'ganancia-uber-taxi', prioridad: 13, titulo: 'Cuánto ganas con Uber, inDrive o entregas', tituloCorto: 'Ganancia con tu carro', corto: 'Después de gasolina, comisión y desgaste.',
    desc: 'Calcula tu ganancia real por mes y por hora manejando con una aplicación o haciendo entregas.',
    fuentes: [F.gasolina, F.sm], ayuda: `La gasolina regular se calcula a ${$f(D.gasolina.central[1])} por galón, el precio de referencia de la zona central hasta el ${D.gasolinaHasta}. La comisión cambia según la aplicación: mírala en tus viajes. El desgaste junta llantas, aceite, frenos y lo que baja de precio el carro.`,
    campos: [din('m', 'Lo que pagan los pasajeros por semana', 320), pct('c', 'Comisión de la aplicación', 20), num('k', 'Kilómetros por semana', 800, 'km'), num('r', 'Rendimiento', 40, 'km por galón'), num('x', 'Desgaste por kilómetro', 0.05, 'dólares'), num('h', 'Horas por semana', 45, 'horas')],
    calcular(v) { if (!(v.m > 0 && v.r > 0 && v.h > 0)) return error('Completa los datos.'); const c = v.m * pos(v.c) / 100, g = pos(v.k) / v.r * D.gasolina.central[1], x = pos(v.k) * pos(v.x), t = v.m - c - g - x; return salida('Ganas por mes', t * 52 / 12, [['Por semana', t], ['Por hora', t / v.h], ['Comisión', 0 - c], ['Gasolina', 0 - g], ['Desgaste', 0 - x]], `Te quedan <strong>${$f(t / v.h)}</strong> por hora. La hora con salario mínimo vale ${$f(D.sm.comercio[3])}.`, { barra: [['Te queda', pos(t), COR.a], ['Comisión', c, COR.b], ['Gasolina', g, COR.c], ['Desgaste', x, COR.d]] }); },
    claves: [/uber|indrive|taxi|pedidosya|hugo|entregas/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'vender-en-cuotas', prioridad: 17, titulo: 'Vender al crédito en tu negocio', tituloCorto: 'Vender al crédito', corto: 'La cuota y el interés que cobras.',
    desc: 'Calcula la cuota si le das crédito a un cliente, lo que ganas de interés y cuándo recuperas tu costo.',
    fuentes: [F.ssf], ayuda: 'La cuota sale con interés sobre saldo. En El Salvador la Ley contra la Usura fija tasas máximas según el monto y el tipo de crédito, que se actualizan cada seis meses: míralas en la Superintendencia del Sistema Financiero antes de poner tu interés.',
    campos: [din('p', 'Precio al contado', 400), din('e', 'Prima', 80), pct('t', 'Interés por año', 15), num('k', 'Cuotas', 6, 'cuotas'), din('c', 'Lo que te costó', 280)],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && k && m > 0)) return error('Completa los datos.'); const q = pago(m, pos(v.t) / 1200, k), t = q * k; return salida('Cuota por mes', q, [['Total que paga el cliente', t + pos(v.e)], ['Interés que ganas', t - m], ['Recuperas tu costo en', Math.max(0, Math.ceil((pos(v.c) - pos(v.e)) / q)), 'num', 'cuotas'], ['Tu ganancia total', t + pos(v.e) - pos(v.c)]], `Son ${k} cuotas de <strong>${$f(q)}</strong>.`); },
    claves: [/vend.*(cuotas|credito)|fiado/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });
})();
