/* Colombia: vivienda, carro, servicios y trámites */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, F, entero, pos, parse, mas, dias, fecha, festivos, pago, aMes, error, salida, R, din, pct, dt, num, op, siNo, COR } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), primero = h => h.montos[0];
  const F_NOT = { t: 'Tarifas de notaría y registro de 2026', url: 'https://www.gerencie.com/tarifas-notariales-y-registrales-en-colombia.html' };
  const F_ARR = { t: 'Cuánto puede subir el arriendo en 2027', url: 'https://elespectador.com/economia/finanzas-personales/cuando-se-sube-el-arriendo-en-2027-y-cual-es-el-tope' };
  const F_VIS = { t: 'Subsidios y topes de vivienda de 2027', url: 'https://www.noticiasrcn.com/economia/subsidios-de-vivienda-en-2027-tras-el-salario-minimo-nuevos-valores-y-topes-vis-1092654' };
  const F_LUZ = { t: 'Subsidio de energía por estrato', url: 'https://www.infobae.com/colombia/2026/04/07/que-estratos-tienen-derecho-a-subsidio-de-energia-electrica-en-2026-asi-puede-verificar-si-es-beneficiario/' };
  const F_MUL = { t: 'Tabla de multas de tránsito de 2026', url: 'https://colombiamove.com/herramientas/multas-transito' };
  const F_FES = { t: 'Ley 51 de 1983: festivos', url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4954' };

  /* Derechos de registro: [hasta, por mil] sobre todo el valor */
  const REG = [[192778606, 9.11], [334149656, 11.31], [494798857, 12.6], [Infinity, 13.33]];
  H({
    id: 'gastos-de-escritura', prioridad: 11, titulo: 'Gastos de escritura y registro', corto: 'Lo que cuesta comprar o vender además del precio.',
    desc: 'Calcula notaría, impuesto de registro, derechos de registro y retención al comprar o vender una casa o apartamento.',
    fuentes: [F_NOT], ayuda: `Notaría: ${$f(30900)} hasta ${$f(259300)} y 3 por mil del resto, más IVA; no incluye copias ni hojas. Registro: de 9,11 a 13,33 por mil según el valor, más 2%. El impuesto de registro lo fija cada departamento entre 0,5% y 1%: en Bogotá, Cundinamarca y Antioquia es 1%. Por costumbre la notaría se paga por mitades, el registro lo paga quien compra y la retención quien vende. Son tarifas de 2026; las nuevas suelen salir a finales de enero.`,
    campos: [din('p', 'Precio en la escritura', 250000000), pct('i', 'Impuesto de registro de tu departamento', 1), op('q', '¿Compras o vendes?', 'c', [['c', 'Compro'], ['v', 'Vendo']]), pct('r', 'Retención del notario a quien vende', 1, 'Baja 10% por año si era tu casa.')],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe el precio.'); const no = (30900 + pos(v.p - 259300) * 0.003) * 1.19, re = v.p <= 12852101 ? 53100 * 1.02 : v.p * REG.find(x => v.p <= x[0])[1] / 1000 * 1.02, im = v.p * pos(v.i) / 100, rt = v.p * pos(v.r) / 100, c = no / 2 + re + im, z = no / 2 + rt;
      return salida(v.q === 'c' ? 'Pagas como comprador' : 'Pagas como vendedor', v.q === 'c' ? c : z, v.q === 'c' ? [['Mitad de la notaría, con IVA', no / 2], ['Impuesto de registro', im], ['Derechos de registro', re], ['Parte del precio', c / v.p * 100, 'pct']] : [['Mitad de la notaría, con IVA', no / 2], ['Retención en la fuente', rt], ['Recibes', v.p - z]], v.q === 'c' ? `Además del precio ten listos unos <strong>${$f(c)}</strong>. Si hay crédito, suma la hipoteca, el avalúo y el estudio de títulos.` : `Te quedan <strong>${$f(v.p - z)}</strong>. La retención la descuentas en tu declaración; la comisión de la inmobiliaria va aparte.`);
    },
    claves: [/escritura|notari|gastos.*(compra|venta)|registro.*(casa|apartamento)/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'aumento-de-arriendo', prioridad: 11, titulo: 'Aumento de arriendo 2027', corto: 'El tope según la inflación.',
    desc: 'Calcula hasta cuánto te pueden subir el arriendo de vivienda y revisa si el aumento que te pidieron es legal.',
    fuentes: [F_ARR], ayuda: `En vivienda urbana el arriendo sube una vez cada 12 meses y máximo lo que subió la inflación del año anterior (Ley 820 de 2003). Para los aumentos de 2027 manda la inflación de 2026, que el DANE publica el 8 de enero. A noviembre iba en ${n(D.ipcNov)}%: es el valor que usamos mientras tanto. Los locales comerciales no tienen este tope. En municipios afectados por el sismo hay un aplazamiento especial.`,
    campos: [din('a', 'Arriendo actual', 1200000), pct('i', 'Inflación de 2026', D.ipcNov, 'Cámbiala por la definitiva desde el 8 de enero.'), din('p', 'Nuevo arriendo que te piden', 0, 'Opcional.')],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el arriendo.'); const x = v.a * (1 + pos(v.i) / 100), e = v.p > 0 ? v.p - x : 0; return salida('Arriendo máximo', x, [['Sube al mes', x - v.a], ['En el año pagas de más', (x - v.a) * 12], v.p > 0 && ['Te piden un aumento de', (v.p / v.a - 1) * 100, 'pct'], e > 0 && ['Pasa el máximo por', e]], [`El nuevo arriendo no puede pasar de <strong>${$f(x)}</strong>.`, v.p > 0 ? e > 1 ? 'Lo que te piden supera el tope: responde por escrito y cita la Ley 820.' : 'Lo que te piden está dentro del tope.' : '']); },
    claves: [/(aument|sub|increment|reajust).*arriendo|arriendo.*(aument|sub|increment|2027)/], desdeTexto: h => ({ a: h.montos[0], p: h.montos[1] })
  });

  H({
    id: 'arriendo-maximo', prioridad: 9, titulo: 'Canon de arriendo según el valor de la vivienda', corto: 'La regla de 1% y lo que rinde.',
    desc: 'Calcula cuánto puedes cobrar como máximo de arriendo por una vivienda y qué rentabilidad te deja al año.',
    fuentes: [F_ARR], ayuda: 'El arriendo mensual no puede pasar de 1% del valor comercial de la vivienda, y para esa cuenta el valor comercial no puede ser más del doble del avalúo catastral. Para la rentabilidad restamos predial, administración y los meses vacíos.',
    campos: [din('v', 'Valor comercial', 280000000), din('c', 'Avalúo catastral', 170000000, 'Está en el recibo del predial.'), din('a', 'Arriendo que piensas cobrar', 1500000), din('g', 'Gastos del dueño en el año', 2400000, 'Predial, arreglos, comisión.'), num('m', 'Meses vacíos al año', 1, 'meses')],
    calcular(v) { if (!(v.v > 0)) return error('Escribe el valor.'); const b = v.c > 0 ? Math.min(v.v, 2 * v.c) : v.v, x = b * 0.01, y = pos(v.a) * (12 - Math.min(12, pos(v.m))) - pos(v.g); return salida('Máximo que puedes cobrar', x, [['Base para el cálculo', b], ['Tu arriendo sobre el valor', pos(v.a) / v.v * 100, 'pct'], ['Te queda en el año', y], ['Rentabilidad anual', y / v.v * 100, 'pct']], [v.a > x ? 'El arriendo que piensas cobrar pasa el máximo legal.' : `Puedes cobrar hasta <strong>${$f(x)}</strong>.`, `Con tu arriendo ganas ${n(y / v.v * 100)}% al año, sin contar lo que suba la propiedad.`]); },
    claves: [/cuanto cobrar.*arriendo|canon|arriendo.*(maximo|valor)|rentabilidad.*(arriendo|apartamento)/], desdeTexto: h => ({ v: primero(h) })
  });

  H({
    id: 'costo-de-arrendar', prioridad: 9, titulo: 'Cuánto necesitas para arrendar', corto: 'El primer mes y el ingreso que piden.',
    desc: 'Suma el primer arriendo, la administración, el estudio y el trasteo, y mira qué ingresos necesitas para arrendar.',
    fuentes: [F_ARR], fuentesTitulo: 'Referencia', ayuda: 'En vivienda urbana la Ley 820 prohíbe exigir depósitos en dinero como garantía del arriendo. Lo normal es que pidan codeudor o un estudio de una aseguradora, que suele costar una parte del canon. Destinar hasta un tercio del ingreso a vivienda es una guía, no una ley.',
    campos: [din('a', 'Arriendo', 1300000), din('ad', 'Administración', 150000), din('e', 'Estudio o póliza', 80000), din('t', 'Trasteo e instalación', 500000), din('s', 'Servicios públicos al mes', 250000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el arriendo.'); const m = v.a + pos(v.ad), x = m + pos(v.e) + pos(v.t); return salida('Para entrar necesitas', x, [['Arriendo y administración', m], ['Gastos una sola vez', x - m], ['Cada mes, con servicios', m + pos(v.s)], ['Ingreso recomendado del hogar', m * 3]], `Ten listos <strong>${$f(x)}</strong> y un ingreso cercano a ${$f(m * 3)}.`); },
    claves: [/arrendar|(necesito|cuesta).*arriendo|irme a vivir/], desdeTexto: h => ({ a: primero(h) })
  });

  H({
    id: 'subsidio-de-vivienda', prioridad: 10, titulo: 'Subsidio de vivienda de tu caja 2027', corto: 'Cuánto te darían según tus ingresos.',
    desc: 'Mira cuánto subsidio de vivienda te puede dar tu caja de compensación en 2027 y cuánto te falta para la cuota inicial.',
    fuentes: [F_VIS], ayuda: `Las cajas dan 30 salarios mínimos (${$f(30 * D.sm)}) a hogares con ingresos de hasta dos salarios, y 20 (${$f(20 * D.sm)}) a los de más de dos y hasta cuatro. Es para vivienda nueva de interés social, para afiliados que no tengan casa y depende de cupos: no está garantizado.`,
    campos: [din('g', 'Ingresos del hogar', 4200000), din('p', 'Precio de la vivienda', 200000000), din('a', 'Ahorros y cesantías', 12000000), pct('f', 'Parte que financia el banco', 70)],
    calcular(v) { if (!(v.g > 0) || !(v.p > 0)) return error('Completa ingresos y precio.'); if (v.p > 150 * D.sm) return error(`Pasa del tope de vivienda de interés social: ${$f(150 * D.sm)} en las ciudades grandes.`); const k = v.g / D.sm, s = k <= 2.0001 ? 30 * D.sm : k <= 4.0001 ? 20 * D.sm : 0, ci = v.p * (1 - Math.min(80, pos(v.f)) / 100), q = pos(ci - s - pos(v.a)), cr = v.p * Math.min(80, pos(v.f)) / 100, cu = pago(cr, aMes(13), 240); return salida('Subsidio posible', s, [['Cuota inicial', ci], ['Te falta ahorrar', q], ['Crédito', cr], ['Cuota aproximada a 20 años, al 13% EA', cu], ['Parte de tu ingreso', cu / v.g * 100, 'pct']], [s ? `Podrías recibir hasta <strong>${$f(s)}</strong>.` : 'Con más de cuatro salarios mínimos no aplica el subsidio de las cajas.', cu > v.g * 0.4 ? 'Ojo: esa cuota pasa de 40% de tus ingresos y el banco no la aprobaría. Pide menos crédito o suma ingresos del hogar.' : '']); },
    claves: [/subsidio.*(vivienda|casa)|mi casa ya|cuota inicial/], desdeTexto: h => ({ g: primero(h) })
  });

  H({
    id: 'tope-vis-y-vip', prioridad: 9, titulo: 'Topes de vivienda VIS y VIP 2027', corto: 'Si tu apartamento es de interés social.',
    desc: 'Revisa si el precio de una vivienda nueva entra en los topes VIP o VIS de 2027 y qué beneficios tiene.',
    fuentes: [F_VIS], ayuda: `Los topes se calculan con el salario mínimo de 2027. VIP: 90 salarios (${$f(90 * D.sm)}). VIS: 135 (${$f(135 * D.sm)}) o 150 (${$f(150 * D.sm)}) en Bogotá, Medellín, Cali, Barranquilla y sus áreas metropolitanas.`,
    campos: [din('p', 'Precio de la vivienda', 240000000), op('c', 'Ciudad', 'g', [['g', 'Bogotá, Medellín, Cali o Barranquilla y su área'], ['o', 'Otro municipio']])],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const t = (v.c === 'g' ? 150 : 135) * D.sm, q = v.p <= 90 * D.sm ? 'VIP' : v.p <= t ? 'VIS' : 'No es VIS'; return salida('Tipo de vivienda', q, [['En salarios mínimos', v.p / D.sm, 'num'], ['Tope VIP', 90 * D.sm], ['Tope VIS de tu ciudad', t], q === 'No es VIS' ? ['Se pasa por', v.p - t] : ['Margen hasta el tope VIS', t - v.p]], q === 'No es VIS' ? 'No aplican el subsidio de las cajas ni la financiación de 80%.' : `Es <strong>${q}</strong>: puedes pedir subsidio y financiar hasta 80%.`, { f: 'texto' }); },
    claves: [/\b(vis|vip)\b|interes social/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'recibo-de-luz', prioridad: 10, titulo: 'Recibo de la luz por estrato', corto: 'Con el subsidio o la contribución.',
    desc: 'Calcula tu recibo de energía según tu consumo, tu estrato y la altura de tu ciudad, con subsidio o contribución.',
    fuentes: [F_LUZ], ayuda: 'El subsidio cubre hasta 60% en estrato 1, 50% en el 2 y 15% en el 3, solo sobre el consumo básico: 130 kWh al mes en municipios a 1.000 metros o más de altura, y 173 kWh en los más bajos. El estrato 4 paga la tarifa plena. Los estratos 5 y 6 suman 20% de contribución. El precio del kWh cambia por empresa y por mes: está en tu recibo.',
    campos: [num('k', 'Consumo del mes', 160, 'kWh'), din('p', 'Precio del kWh', 900, 'Costo unitario que aparece en tu recibo.'), op('e', 'Estrato', '2', ['1', '2', '3', '4', '5', '6'].map(x => [x, x])), op('h', 'Tu ciudad', '130', [['130', 'A 1.000 m o más: Bogotá, Medellín, Pasto'], ['173', 'A menos de 1.000 m: Cali, Barranquilla, Neiva']]), din('o', 'Alumbrado, aseo y otros', 0)],
    calcular(v) { if (!(v.k > 0) || !(v.p > 0)) return error('Completa consumo y precio.'); const b = v.k * v.p, s = Math.min(v.k, +v.h) * v.p * ({ 1: 0.6, 2: 0.5, 3: 0.15 }[v.e] || 0), c = +v.e > 4 ? b * 0.2 : 0, t = b - s + c + pos(v.o); return salida('Pagas', t, [['Consumo sin subsidio', b], s && ['Subsidio', -s], c && ['Contribución (20%)', c], pos(v.o) && ['Otros cobros', v.o], ['Cada kWh te sale a', (b - s + c) / v.k]], [`Tu recibo es de <strong>${$f(t)}</strong>.`, s && v.k > +v.h ? `Pasas del consumo básico: los últimos ${n(v.k - +v.h)} kWh los pagas sin subsidio.` : '']); },
    claves: [/\bluz\b|energia|\bkwh\b|estrato/], desdeTexto: h => ({ k: primero(h) })
  });

  H({
    id: 'costo-del-carro', prioridad: 9, titulo: 'Cuánto cuesta tener carro', corto: 'Gasolina, seguros, impuestos y lo que pierde.',
    desc: 'Suma gasolina, seguros, impuesto, mantenimiento, parqueadero y desvalorización para saber cuánto te cuesta el carro al mes.',
    fuentes: [{ t: 'Precios de la gasolina en diciembre de 2026', url: 'https://www.portafolio.co/economia/gasolina-y-acpm-no-subiran-en-diciembre-de-2026-estos-son-los-precios-por-ciudad-en-colombia-507468' }], ayuda: `Un carro mediano recorre entre 35 y 45 km por galón. La gasolina en Bogotá estaba en ${$f(16331)} en diciembre de 2026 y en 2027 su IVA sube de 5% a 19%, así que puede encarecerse. Pon tu SOAT, tu seguro y tu impuesto reales.`,
    campos: [din('v', 'Valor del carro', 50000000), num('k', 'Kilómetros al mes', 1000, 'km'), num('r', 'Rendimiento', 40, 'km por galón'), din('g', 'Precio del galón', 16331), din('a', 'SOAT, seguro, impuesto y revisión al año', 3500000), din('m', 'Mantenimiento al año', 1800000), din('p', 'Parqueadero, peajes y lavado al mes', 250000), pct('d', 'Pierde valor al año', 8)],
    calcular(v) { if (!(v.k > 0) || !(v.r > 0) || !(v.g > 0)) return error('Completa kilómetros, rendimiento y precio.'); const g = v.k / v.r * v.g, f = (pos(v.a) + pos(v.m)) / 12, d = pos(v.v) * pos(v.d) / 1200, t = g + f + pos(v.p) + d; return salida('Costo al mes', t, [['Gasolina', g], ['Seguros, impuesto y mantenimiento', f], ['Parqueadero, peajes y lavado', pos(v.p)], ['Pérdida de valor', d], ['Por kilómetro', t / v.k], ['En el año', t * 12]], `Tu carro cuesta <strong>${$f(t)}</strong> al mes. Compáralo con taxi, aplicaciones y transporte público.`, { barra: [['Gasolina', g, COR.a], ['Fijos', f, COR.c], ['Parqueadero', pos(v.p), COR.d], ['Pierde valor', d, COR.b]] }); },
    claves: [/cuesta.*(tener|mantener).*carro|gastos? del carro|mantener.*carro/]
  });

  const MUL = { A: 168800, B: 337600, C: 633100, D: 1266200, E: 1899200 };
  const TIPOS = [['C-pico', 'Pico y placa', 'C'], ['C-vel', 'Exceso de velocidad', 'C'], ['C-parq', 'Mal parqueado', 'C'], ['C-tec', 'Sin revisión técnico-mecánica', 'C'], ['C-cel', 'Usar el celular al conducir', 'C'], ['C-cint', 'Sin cinturón o moto sin casco', 'C'], ['D-soat', 'Sin SOAT', 'D'], ['D-rojo', 'Semáforo en rojo o contravía', 'D'], ['D-lic', 'Sin haber sacado la licencia', 'D'], ['B-lic', 'Licencia vencida o sin llevarla', 'B'], ['A-bici', 'Infracción en bicicleta', 'A'], ['E-ileg', 'Transporte ilegal', 'E']];
  H({
    id: 'multa-de-transito', prioridad: 10, titulo: 'Multas de tránsito y descuentos', corto: 'Cuánto pagas si haces el curso a tiempo.',
    desc: 'Mira cuánto vale un comparendo en Colombia y cuánto pagas con el descuento de 50% o 25% por hacer el curso.',
    fuentes: [F_MUL], ayuda: `Valores de 2026: los de 2027 cambian cuando se fije la nueva UVB. Comparendo en la vía: 50% de descuento si pagas y haces el curso en los 5 días hábiles, y 25% del día 6 al 20. Fotomulta: 50% hasta el día 11 hábil desde la notificación y 25% del 12 al 26. Las multas por alcohol van desde ${$f(3798544)} y no tienen descuento.`,
    campos: [op('t', 'Infracción', 'C-pico', TIPOS.map(x => [x[0], x[1]])), op('m', 'Cómo te la pusieron', 'v', [['v', 'Un agente en la vía'], ['f', 'Fotomulta']]), num('d', 'Días hábiles desde el comparendo o la notificación', 4, 'días')],
    calcular(v) { const t = TIPOS.find(x => x[0] === v.t), b = MUL[t[2]], [a, c] = v.m === 'v' ? [5, 20] : [11, 26], d = pos(v.d), q = d <= a ? 0.5 : d <= c ? 0.25 : 0; return salida('Pagas', b * (1 - q), [['Categoría', t[2], 'texto'], ['Valor completo', b], q && ['Descuento con curso', -b * q], ['Último día para el 50%', `día ${a} hábil`, 'texto'], ['Último día para el 25%', `día ${c} hábil`, 'texto']], q ? `Con el curso pagas <strong>${$f(b * (1 - q))}</strong> y te ahorras ${$f(b * q)}. El curso puede tener un costo aparte.` : 'Ya pasó el plazo del descuento: pagas completo y después corren intereses. Puedes pedir un acuerdo de pago.'); },
    claves: [/multa|comparendo|fotomulta|pico y placa|infraccion/]
  });

  H({
    id: 'cuota-alimentaria', cat: 'utiles', prioridad: 9, titulo: 'Cuota de alimentos para los hijos', corto: 'Un punto de partida según gastos e ingresos.',
    desc: 'Reparte los gastos de los hijos según el ingreso de cada padre y mira el tope que un juez puede embargar.',
    fuentes: [{ t: 'Embargo del salario por alimentos', url: 'https://www.eltiempo.com/economia/finanzas-personales/embargo-de-salario-cuanto-le-pueden-quitar-para-la-pension-alimenticia-860772' }], ayuda: 'La ley no fija un porcentaje. El juez o el comisario mira lo que necesitan los hijos y lo que puede cada padre. Un juez puede embargar hasta 50% del salario y de las prestaciones. Esta cuenta reparte los gastos en proporción a los ingresos. La cuota se reajusta cada año.',
    campos: [din('g', 'Gastos de los hijos al mes', 1500000, 'Comida, colegio, salud, ropa, vivienda.'), din('a', 'Ingreso de quien paga la cuota', 3000000), din('b', 'Ingreso de quien vive con ellos', 2000000)],
    calcular(v) { const t = pos(v.a) + pos(v.b); if (!(v.g > 0) || !(v.a > 0)) return error('Completa gastos e ingresos.'); const x = v.g * v.a / t, m = v.a * 0.5; return salida('Cuota de referencia', Math.min(x, m), [['Parte que le toca según ingresos', v.a / t * 100, 'pct'], ['Aporta la otra persona', v.g - Math.min(x, m)], ['Máximo embargable', m], ['Parte de su ingreso', Math.min(x, m) / v.a * 100, 'pct']], [`Repartiendo según ingresos, la cuota sería de <strong>${$f(Math.min(x, m))}</strong>.`, 'Lo acordado conviene firmarlo en una comisaría de familia o un centro de conciliación.']); },
    claves: [/aliment(os|aria|icia)|cuota.*hijos/], desdeTexto: h => ({ g: h.montos[1], a: h.montos[0] })
  });

  H({
    id: 'ahorro-para-la-universidad', cat: 'finanzas', prioridad: 9, titulo: 'Ahorrar para la universidad', corto: 'Cuánto guardar cada mes desde hoy.',
    desc: 'Calcula cuánto costará una carrera cuando tu hijo entre a la universidad y cuánto ahorrar al mes para pagarla.',
    fuentes: [{ t: 'Costos de la educación superior', url: 'https://www.portafolio.co/economia/finanzas/costos-de-la-educacion-superior-suben-6-14-en-2025-con-mayor-presion-en-personal-y-brechas-entre-sectores-484834' }], ayuda: 'La matrícula sube cada año. En 2025 los costos de la educación superior subieron 6,14%. El ahorro crece con la tasa que pongas. En universidades públicas la matrícula puede ser gratis para quienes cumplen los requisitos de Puedo Estudiar.',
    campos: [din('m', 'Matrícula de un semestre hoy', 7000000), num('s', 'Semestres', 10), num('y', 'Años que faltan', 10, 'años'), pct('i', 'Aumento anual de la matrícula', 6.14), pct('t', 'Rendimiento de tu ahorro (EA)', 9), din('a', 'Ya tienes ahorrado', 0)],
    calcular(v) { const y = pos(v.y), s = entero(v.s); if (!(v.m > 0) || !s || !y) return error('Completa matrícula, semestres y años.'); if (s > 20 || y > 40) return error('Escribe hasta 20 semestres y 40 años.'); const g = 1 + pos(v.i) / 100; let c = 0; for (let k = 0; k < s; k++) c += v.m * Math.pow(g, y + Math.floor(k / 2)); const i = aMes(v.t), k = y * 12, f = Math.pow(1 + i, k), q = pos(c - pos(v.a) * f) * (i ? i / (f - 1) : 1 / k); return salida('Ahorra cada mes', q, [['Carrera completa a precios de entonces', c], ['Primer semestre', v.m * Math.pow(g, y)], ['Aportas en total', q * k], ['Ganan los rendimientos', c - q * k - pos(v.a)]], `Guardando <strong>${$f(q)}</strong> al mes durante ${n(y)} años tendrás la carrera pagada al empezar.`); },
    claves: [/universidad|carrera|matricula.*(semestre|univers)|icetex/], desdeTexto: h => ({ m: primero(h), y: h.anios || undefined })
  });

  R({
    id: 'dias-habiles', cat: 'utiles', prioridad: 9, titulo: 'Días hábiles en Colombia', corto: 'Con los 19 festivos de cada año.',
    desc: 'Cuenta los días hábiles entre dos fechas o suma días hábiles a una fecha con los festivos de Colombia.',
    fuentes: [F_FES], ayuda: 'Se quitan domingos y festivos, y también los sábados si lo eliges. Desde 2026 se suma el festivo de la Virgen de Chiquinquirá, en julio. El primer día no se cuenta. Los juzgados tienen además su propia vacancia judicial.',
    campos: [dt('a', 'Desde', '2027-01-04'), op('q', '¿Qué necesitas?', 's', [['s', 'Sumar días hábiles'], ['c', 'Contar hasta otra fecha']]), Object.assign(num('k', 'Días hábiles', 15, 'días'), { cuando: v => v.q === 's' }), Object.assign(dt('b', 'Hasta', '2027-01-29'), { cuando: v => v.q === 'c' }), siNo('s', '¿El sábado cuenta?')],
    calcular(v) {
      const a = parse(v.a), fe = {}; if (!a) return error('Escribe la fecha.'); const fs = y => fe[y] || (fe[y] = festivos(y).map(f => +f[0])), hab = d => d.getDay() && (v.s === 'si' || d.getDay() < 6) && !fs(d.getFullYear()).includes(+d);
      if (v.q === 's') { const k = entero(v.k); if (!k || k > 2000) return error('Escribe entre 1 y 2.000 días.'); let d = a, c = 0; while (c < k) { d = mas(d, 1); if (hab(d)) c++; } return salida('Se cumple el', fecha(d), [['Día', d.toLocaleDateString('es-CO', { weekday: 'long' }), 'texto'], ['Días calendario', dias(a, d), 'entero']], `${k} días hábiles después del ${fecha(a)} es el <strong>${fecha(d)}</strong>.`, { f: 'texto' }); }
      const b = parse(v.b); if (!b || b <= a) return error('La segunda fecha debe ser posterior.'); if (dias(a, b) > 4000) return error('Elige un periodo más corto.'); let c = 0, f = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) { if (hab(d)) c++; if (fs(d.getFullYear()).includes(+d)) f++; } return salida('Días hábiles', c, [['Días calendario', dias(a, b), 'entero'], ['Festivos en ese periodo', f, 'entero']], `Hay <strong>${c} días hábiles</strong> entre las dos fechas.`, { f: 'entero' });
    },
    claves: [/dias? habil/], desdeTexto: h => ({ k: h.dias || undefined })
  });

  R({
    id: 'festivos', cat: 'utiles', prioridad: 10, titulo: 'Festivos de Colombia 2027', corto: 'La lista completa y los puentes.',
    desc: 'Mira todos los festivos de Colombia del año que elijas, con el día de la semana y los puentes.',
    fuentes: [F_FES], ayuda: 'Varios festivos se pasan al lunes siguiente por la Ley 51 de 1983. Jueves y Viernes Santo dependen de la Pascua. Desde 2026 la Ley 2578 agrega la Virgen de Chiquinquirá, el 9 de julio, que también pasa al lunes.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 1984 || y > 2100) return error('Escribe un año entre 1984 y 2100.'); const l = festivos(y), hoy = new Date(), p = l.find(f => f[0] >= hoy), pu = l.filter(f => [1, 5].includes(f[0].getDay())).length, d = f => f.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); return salida(`Festivos en ${y}`, l.length, [['Fines de semana largos', pu, 'entero'], ['Caen sábado o domingo', l.filter(f => [0, 6].includes(f[0].getDay())).length, 'entero'], ...l.map(f => [f[1], d(f[0]), 'texto'])], p && y >= hoy.getFullYear() ? `El próximo es <strong>${p[1]}</strong>, el ${d(p[0])}.` : `En ${y} hay ${l.length} festivos.`, { f: 'entero' }); },
    claves: [/festivos?|puentes?/], desdeTexto: h => ({ y: h.montos.find(x => x > 1983 && x < 2101) })
  });
})();
