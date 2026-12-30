/* Colombia: negocios, empleadores e independientes */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, F, conAux, seguridad, retencion, entero, pos, error, salida, R, din, pct, num, op, siNo, COR, notaUVT, notaLey } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d)), primero = h => h.montos[0];
  const RIESGO = [['1', 'I: oficina, comercio'], ['2', 'II: bajo'], ['3', 'III: medio'], ['4', 'IV: alto, transporte'], ['5', 'V: máximo, construcción']];
  const F_EMP = { t: 'Aportes del empleador sobre lo que pasa de tres salarios', url: 'https://www.portafolio.co/economia/reforma-tributaria/de-cada-salario-que-supere-5-78-millones-las-empresas-pagaran-una-tarifa-del-23-sobre-ese-exceso-desde-508850' };

  N({
    id: 'costo-empleado', prioridad: 11, titulo: 'Cuánto cuesta un empleado en 2027', corto: 'El sueldo más prestaciones y aportes.',
    desc: 'Calcula el costo mensual real de contratar a alguien en 2027, con prima, cesantías, vacaciones, pensión, caja y ARL.',
    fuentes: [F.sm, F_EMP, F.nomina, F.arl], ayuda: `Prestaciones: cesantías 8,33%, intereses 1%, prima 8,33% (con auxilio de transporte) y vacaciones 4,17%. Aportes: pensión 12%, caja 4% y ARL. Las empresas exoneradas no pagan salud, SENA ni ICBF hasta tres salarios mínimos; sobre lo que pasa de ahí pagan 23%. Quien no está exonerado paga 13,5% sobre todo. Una persona natural con un solo empleado normalmente no está exonerada. ${notaLey}`,
    campos: [din('s', 'Sueldo mensual', D.sm), op('r', 'Clase de riesgo', '1', RIESGO), op('e', '¿Quién contrata?', 'si', [['si', 'Empresa, SIMPLE o persona con 2 a 5 empleados'], ['no', 'No exonerado: persona con un empleado o entidad sin ánimo de lucro']])],
    calcular(v) {
      if (!(v.s >= D.sm)) return error(`El sueldo de un mes completo no puede ser menor a ${$f(D.sm)}.`);
      const a = conAux(v.s) ? D.aux : 0, b = v.s + a, pre = b * (1 / 12 + 0.01 + 1 / 12), vac = v.s / 24, i = Math.min(v.s, 25 * D.sm), pen = i * 0.12, caja = v.s * 0.04, arl = i * D.arl[v.r] / 100, par = v.e === 'si' ? pos(i - 3 * D.sm) * 0.23 : i * 0.135, t = b + pre + vac + pen + caja + arl + par;
      return salida('Costo al mes', t, [['Sueldo', v.s], a && ['Auxilio de transporte', a], ['Prima, cesantías e intereses', pre], ['Vacaciones', vac], ['Pensión (12%)', pen], ['Caja de compensación (4%)', caja], [`ARL (${n(D.arl[v.r], 3)}%)`, arl], par && ['Salud, SENA e ICBF', par], ['Costo en el año', t * 12]], [`Además de los ${$f(v.s)} de sueldo gastas ${$f(t - v.s)}: en total <strong>${$f(t)}</strong>.`, `Es ${n((t / v.s - 1) * 100, 0)}% más que el sueldo.`],
        { barra: [['Sueldo y auxilio', b, COR.a], ['Prestaciones', pre + vac, COR.c], ['Aportes', pen + caja + arl + par, COR.b]] });
    },
    claves: [/cost(o|ar).*(emplead|trabajador|contrat)|cuanto (cuesta|vale) (un|contratar)/], desdeTexto: h => ({ s: primero(h) })
  });

  N({
    id: 'cuenta-de-cobro', prioridad: 10, titulo: 'Cuenta de cobro: cuánto te queda', corto: 'Después de retención, ICA y seguridad social.',
    desc: 'Mira cuánto recibes de verdad de una cuenta de cobro después de la retención, el ICA, las estampillas y tu seguridad social.',
    fuentes: [{ t: 'Tabla de retención en la fuente 2027', url: 'https://siemprealdia.co/colombia/impuestos/tarifas-y-cuantias-minimas-de-retencion-en-la-fuente/' }, F.nomina, F.uvt], ayuda: `Honorarios: te retienen 10% o 11%. Si pides que te apliquen la tabla de salarios (no contrataste a dos o más personas para ese trabajo), la retención baja o desaparece. La seguridad social se calcula sobre 40% del ingreso. Con entidades públicas pueden sumarse estampillas. ${notaUVT}`,
    campos: [din('m', 'Valor de la cuenta de cobro', 5000000), op('t', 'Retención', 'tabla', [['tabla', 'Tabla de salarios (art. 383)'], ['10', 'Honorarios 10%'], ['11', 'Honorarios 11%'], ['4', 'Servicios 4%'], ['6', 'Servicios 6%'], ['0', 'No me retienen']]), num('i', 'Tarifa de ICA que te retienen', 0, 'por mil'), pct('e', 'Estampillas y otros descuentos', 0), siNo('s', '¿Restar tu seguridad social?', 'si')],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe el valor.'); const ss = seguridad(v.m), r = v.t === 'tabla' ? retencion(v.m, ss.total).imp : v.m * v.t / 100, i = v.m * pos(v.i) / 1000, e = v.m * pos(v.e) / 100, s = v.s === 'si' ? ss.total : 0, q = v.m - r - i - e;
      return salida('Te queda', q - s, [['Valor cobrado', v.m], ['Retención en la fuente', 0 - r], i && ['ICA', -i], e && ['Estampillas y otros', -e], ['Entra a tu cuenta', q], s && ['Tu seguridad social', -s]], [`De ${$f(v.m)} te quedan <strong>${$f(q - s)}</strong>.`, 'La retención no se pierde: la restas en tu declaración de renta.']);
    },
    claves: [/cuenta de cobro|honorario|contratista/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'tarifa-independiente', prioridad: 9, titulo: 'Cuánto cobrar por hora como independiente', corto: 'Con aportes, gastos y vacaciones incluidos.',
    desc: 'Calcula tu tarifa por hora y por proyecto a partir de lo que quieres ganar limpio cada mes en Colombia.',
    fuentes: [F.ley, F.nomina, F.arl], ayuda: `Buscamos el ingreso que, después de seguridad social, gastos e impuestos, deja lo que quieres. La seguridad social se calcula sobre 40% del ingreso. Las semanas libres se reparten en el resto del año, porque nadie te paga vacaciones.`,
    campos: [din('q', 'Lo que quieres ganar limpio al mes', 5000000), din('g', 'Gastos de tu trabajo al mes', 400000, 'Internet, programas, transporte.'), num('h', 'Horas que puedes cobrar por semana', 25, 'horas', 'Sin contar ventas ni administración.'), num('w', 'Semanas libres al año', 5, 'semanas'), pct('i', 'Reserva para impuestos', 5)],
    calcular(v) {
      const w = 52 - pos(v.w); if (!(v.q > 0) || !(v.h > 0) || w <= 0 || v.i >= 60) return error('Revisa los datos.');
      const nt = m => m * (1 - pos(v.i) / 100) - seguridad(m).total - pos(v.g); let a = 0, b = v.q * 4 + pos(v.g) * 4 + D.sm; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (nt(m) < v.q) a = m; else b = m; }
      const ho = b * 12 / (w * v.h);
      return salida('Cobra por hora', ho, [['Tienes que facturar al mes', b], ['Seguridad social', -seguridad(b).total], ['Gastos', -pos(v.g)], ['Reserva para impuestos', -b * pos(v.i) / 100], ['Un proyecto de 40 horas', ho * 40]], `Para que te queden ${$f(v.q)} cobra al menos <strong>${$f(ho)}</strong> por hora.`);
    },
    claves: [/cuanto cobr(o|ar)|tarifa.*(hora|independ|freelance)|freelance/], desdeTexto: h => ({ q: primero(h) })
  });

  const DAT = { b: ['Bold', 2.69, 300], w: ['Wompi', 2.65, 700], m: ['Mercado Pago (14 días)', 2.79, 800] };
  N({
    id: 'comision-datafono', prioridad: 10, titulo: 'Comisión del datáfono o link de pago', corto: 'Cuánto recibes y cuánto cobrar.',
    desc: 'Compara cuánto te descuentan Bold, Wompi y Mercado Pago por una venta, y qué precio poner para recibir lo que quieres.',
    fuentes: [{ t: 'Wompi', url: 'https://wompi.com' }, { t: 'Bold', url: 'https://bold.co' }], fuentesTitulo: 'Dónde confirmar', ayuda: 'Tarifas revisadas el 28 de diciembre de 2026, a las que se suma IVA de 19% sobre la comisión: Bold 2,69% + $300, Wompi 2,65% + $700 y Mercado Pago 2,79% + $800 con dinero a 14 días. Cambian según el medio de pago y el plan. No incluye las retenciones de renta, IVA e ICA que hace el banco en ventas con tarjeta.',
    campos: [din('m', 'Valor de la venta', 80000), op('p', 'Plataforma', 'b', [...Object.entries(DAT).map(([k, x]) => [k, x[0]]), ['o', 'Otra']]), Object.assign(pct('c', 'Comisión', 3), { cuando: v => v.p === 'o' }), Object.assign(din('f', 'Cobro fijo por venta', 0), { cuando: v => v.p === 'o' })],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe el valor.'); const [nom, c, f] = v.p === 'o' ? ['la plataforma', pos(v.c), pos(v.f)] : DAT[v.p], x = (v.m * c / 100 + f) * 1.19, y = (v.m + f * 1.19) / (1 - c / 100 * 1.19);
      return salida('Recibes', v.m - x, [['Comisión', -x / 1.19], ['IVA de la comisión', -x + x / 1.19], ['Costo real', x / v.m * 100, 'pct'], ['Para recibir la venta completa, cobra', y]], [`De ${$f(v.m)} ${nom} se queda con <strong>${$f(x)}</strong>.`, 'Si piensas cobrar un recargo por pagar con tarjeta, avísalo a la vista y antes de la compra: hacerlo sin avisar puede costarte una multa.']);
    },
    claves: [/datafono|\bbold\b|wompi|link de pago|pasarela|mercado ?pago/], desdeTexto: h => ({ m: primero(h), p: /wompi/.test(h.texto) ? 'w' : /mercado/.test(h.texto) ? 'm' : 'b' })
  });

  const MM = [[0, 2, 0.7], [6500, 47.5, 0.35], [25000, 112.25, 0.1], [65000, 152.25, 0.045], [650000, 415.5, 0.025], [2000000, 753, 0.0125]];
  N({
    id: 'matricula-mercantil', prioridad: 9, titulo: 'Matrícula mercantil: cuánto cuesta renovar', corto: 'Según los activos de tu negocio.',
    desc: 'Calcula cuánto pagas en la cámara de comercio por matricular o renovar tu negocio según el valor de tus activos.',
    fuentes: [{ t: 'Tarifas de la matrícula mercantil', url: 'https://siemprealdia.co/colombia/contabilidad/renovacion-de-la-matricula-mercantil/' }], ayuda: `Usa las tarifas de 2026, con la UVB de ${$f(D.uvb26)}. Las de 2027 suben cuando el Ministerio de Hacienda fije la UVB nueva, y hay un proyecto de decreto para cambiarlas. Se renueva cada año hasta el 31 de marzo. Cada local tiene un cobro aparte, que no está incluido.`,
    campos: [din('a', 'Activos al 31 de diciembre', 25000000, 'Mercancía, equipos, dinero, vehículos del negocio.')],
    calcular(v) { if (!(v.a > 0)) return error('Escribe tus activos.'); const u = D.uvb26, t = MM.filter(x => v.a > x[0] * u).pop(), k = Math.min(1000, t[1] + t[2] * (v.a - t[0] * u) / 1e6), x = k * u; return salida('Matrícula o renovación', x, [['En UVB', k, 'num'], ['Parte de tus activos', x / v.a * 100, 'pct']], [`Pagas cerca de <strong>${$f(x)}</strong>, con tarifas de 2026.`, 'Si no renuevas a tiempo te expones a una multa de hasta 17 salarios mínimos.']); },
    claves: [/matricula mercantil|camara de comercio|renovar.*negocio/], desdeTexto: h => ({ a: primero(h) })
  });

  N({
    id: 'empleada-domestica-por-dias', cat: 'trabajo', prioridad: 11, titulo: 'Empleada doméstica por días 2027', corto: 'Pago, prestaciones y aportes por semanas.',
    desc: 'Calcula cuánto pagarle a una empleada doméstica que va por días, con auxilio de transporte, prestaciones y seguridad social.',
    fuentes: [F.sm, { t: 'UGPP: trabajadores a tiempo parcial', url: 'https://www.ugpp.gov.co/wp-content/uploads/2026/02/ABC-Trabajadores-a-Tiempo-Parcial.pdf' }, F.arl], ayuda: `El día no puede pagarse por debajo de ${$f(D.sm / 30)} más ${$f(D.aux / 30)} de transporte. Prestaciones: 21,83% de lo pagado, sin transporte en las vacaciones. Con menos de 30 días al mes se cotiza por semanas: de 1 a 7 días, una; de 8 a 14, dos; de 15 a 21, tres; más, cuatro. Cada semana vale un cuarto del salario mínimo. Tú pagas 12% de pensión y 4% de caja; a ella se le descuenta 4%. La ARL se paga completa sobre un mínimo. Este sistema sirve si tiene Sisbén o es beneficiaria en salud.`,
    campos: [din('p', 'Pago por día, sin transporte', 80000), num('d', 'Días al mes', 8, 'días')],
    calcular(v) {
      const d = entero(v.d), m = D.sm / 30; if (!d || !(v.p > 0)) return error('Completa pago y días.'); if (d >= 30) return error('Con el mes completo se paga y se cotiza como un contrato normal: usa la calculadora de costo de un empleado.'); if (v.p < m - 1) return error(`El mínimo por día en 2027 es ${$f(m)}, más ${$f(D.aux / 30)} de transporte.`);
      const s = v.p * d, a = v.p * 30 <= 2 * D.sm ? D.aux / 30 * d : 0, pre = (s + a) * (1 / 6 + 0.01), vac = s / 24, w = Math.min(4, Math.ceil(d / 7)), b = D.sm / 4 * w, ap = b * 0.16 + D.sm * D.arl[1] / 100, t = s + a + pre + vac + ap;
      return salida('Te cuesta al mes', t, [['Días trabajados', s], a && ['Auxilio de transporte', a], ['Prima, cesantías e intereses', pre], ['Vacaciones', vac], [`Pensión, caja y ARL (${w} semana${w > 1 ? 's' : ''})`, ap], ['Ella recibe cada mes', s + a - b * 0.04]], [`Por ${d} días al mes el costo completo es de <strong>${$f(t)}</strong>, o ${$f(t / d)} por día.`, 'La prima se paga en junio y diciembre; las cesantías, en febrero. Aquí las repartimos por mes.']);
    },
    claves: [/domestic|empleada|por dias|aseo.*casa/], desdeTexto: h => ({ p: primero(h), d: h.dias || undefined })
  });

  N({
    id: 'factura-con-retenciones', prioridad: 9, titulo: 'Factura con IVA y retenciones', corto: 'Retefuente, reteIVA y reteICA en una cuenta.',
    desc: 'Arma el total de una factura con IVA y resta retención en la fuente, retención de IVA y retención de ICA.',
    fuentes: [{ t: 'Tabla de retención en la fuente 2027', url: 'https://siemprealdia.co/colombia/impuestos/tarifas-y-cuantias-minimas-de-retencion-en-la-fuente/' }], ayuda: 'El IVA y la retención en la fuente se calculan sobre el valor antes de impuestos. El reteIVA es 15% del IVA y solo lo hacen los grandes contribuyentes y otros agentes autorizados. El reteICA depende del municipio y va por mil. Quien está en el SIMPLE no sufre retención de renta.',
    campos: [din('m', 'Valor antes de IVA', 3000000), op('i', 'IVA', '19', [['19', '19%'], ['5', '5%'], ['0', 'Sin IVA']]), pct('r', 'Retención en la fuente', 4), siNo('ri', '¿Te hacen reteIVA?'), num('ic', 'ReteICA', 10, 'por mil')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const i = v.m * v.i / 100, r = v.m * pos(v.r) / 100, q = v.ri === 'si' ? i * 0.15 : 0, c = v.m * pos(v.ic) / 1000, t = v.m + i; return salida('Te pagan', t - r - q - c, [['Valor', v.m], ['IVA', i], ['Total de la factura', t], ['Retención en la fuente', 0 - r], q && ['ReteIVA (15% del IVA)', -q], c && ['ReteICA', -c], ['Menos el IVA que debes girar, te queda', v.m - r - c]], `La factura es de ${$f(t)} y te consignan <strong>${$f(t - r - q - c)}</strong>.`); },
    claves: [/factura|reteiva|reteica/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'precio-de-venta', prioridad: 9, titulo: 'Precio de venta con IVA y margen', corto: 'Que te quede la ganancia que quieres.',
    desc: 'Calcula a cuánto vender un producto para ganar el margen que quieres después de IVA, comisión y gastos.',
    fuentes: [{ t: 'Tarifas de IVA y cambios de 2027', url: 'https://www.gerencie.com/reforma-tributaria-2026.html' }], ayuda: 'Margen no es lo mismo que recargo: si algo te cuesta $10.000 y le sumas 30%, tu margen es de 23%. Aquí el margen se calcula sobre el precio sin IVA. La comisión de tarjeta se cobra sobre el precio final, con IVA.',
    campos: [din('c', 'Costo del producto, sin IVA', 20000), pct('g', 'Margen que quieres', 30), pct('k', 'Comisión por cobro, con su IVA', 3), op('i', 'IVA de tu producto', '19', [['19', '19%'], ['5', '5%'], ['0', 'No cobro IVA']])],
    calcular(v) { const i = v.i / 100, q = 1 - pos(v.g) / 100 - pos(v.k) / 100 * (1 + i); if (!(v.c > 0) || q <= 0) return error('Revisa el costo y el margen.'); const p = v.c / q, f = p * (1 + i); return salida('Precio al público', f, [['Precio sin IVA', p], i && ['IVA', p * i], ['Comisión por cobro', -f * pos(v.k) / 100], ['Tu ganancia', p * pos(v.g) / 100], ['Recargo sobre el costo', (p / v.c - 1) * 100, 'pct']], `Vende a <strong>${$f(f)}</strong> para ganar ${$f(p * pos(v.g) / 100)} por unidad.`); },
    claves: [/precio de venta|a cuanto vend|margen/], desdeTexto: h => ({ c: primero(h), g: h.pct ?? undefined })
  });
})();
