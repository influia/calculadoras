/* Uruguay: impuestos de personas (DGI, aduana, patente) */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, aportes, franjas, tasaTope, parse, dias, error, salida, R, din, pct, dt, num, op, siNo, COR, primero, notaBPC } = U;
  const T = d => R(Object.assign({ cat: 'impuestos' }, d));
  const us = x => C.fmt(x, 'usd', 'uy'), usd = (id, label, valor, nota) => num(id, label, valor, 'US$', nota);
  const T7 = { t: 'Título 7 de la DGI: IRPF', url: 'https://www.impo.com.uy/bases/todgi-2023/7-2024' };
  const F_IVA = { t: 'DGI: IVA', url: 'https://www.gub.uy/direccion-general-impositiva/' };
  const F_ALQ = { t: 'DGI: exoneración de arrendamientos', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/exoneracion-arrendamientos' };
  const F_ADU = { t: 'Aduanas: régimen de envíos postales internacionales', url: 'https://www.aduanas.gub.uy/innovaportal/v/28236/14/innova.front/entro-en-vigencia-el-decreto-que-reglamenta-el-regimen-para-envios-postales-internacionales.html' };
  const F_SUCIVE = { t: 'SUCIVE: patente de rodados', url: 'https://www.sucive.gub.uy/' };
  const noResidentes = 'Vale para quienes son residentes fiscales en Uruguay.';

  T({
    id: 'iva', prioridad: 9, titulo: 'Calculadora de IVA en Uruguay', corto: 'Sumar o sacar el 22 % y el 10 %.',
    desc: 'Agregá el IVA a un precio o separalo de un total, con la tasa básica de 22 % o la mínima de 10 %.',
    fuentes: [F_IVA], ayuda: 'La tasa básica es 22 %. La mínima, de 10 %, se usa en alimentos de la canasta, medicamentos, transporte de pasajeros, hotelería y servicios de salud, entre otros. Para sacar el IVA de un total no se resta 22 %: se divide entre 1,22.',
    campos: [din('m', 'Monto', 1000), op('q', '¿Qué querés hacer?', 'mas', [['mas', 'Sumar el IVA'], ['sin', 'Sacar el IVA']]), op('t', 'Tasa', '22', [['22', '22 %'], ['10', '10 %']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribí un monto.');
      const t = +v.t / 100, neto = v.q === 'mas' ? v.m : v.m / (1 + t), i = neto * t;
      return salida(v.q === 'mas' ? 'Precio con IVA' : 'Precio sin IVA', v.q === 'mas' ? neto + i : neto, [['Sin IVA', neto], [`IVA (${v.t} %)`, i], ['Con IVA', neto + i]], v.q === 'mas' ? `A ${$f(neto)} se le suman ${$f(i)} de IVA: <strong>${$f(neto + i)}</strong>.` : `De ${$f(v.m)}, el IVA son ${$f(i)} y el precio neto es <strong>${$f(neto)}</strong>.`);
    },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), q: /sin iva|sacar|descontar|incluido/.test(h.texto) ? 'sin' : 'mas' })
  });

  T({
    id: 'iva-tarjeta', prioridad: 24, titulo: 'Descuento de IVA con tarjeta', corto: 'Lo que ahorrás pagando con débito o en restaurantes.',
    desc: 'Calculá cuánto te devuelven de IVA cuando pagás con débito, dinero electrónico o tarjeta en gastronomía.',
    fuentes: [F_IVA], ayuda: 'Con débito o dinero electrónico el IVA baja 2 puntos. En restaurantes, bares, servicios para fiestas y alquiler de autos sin chofer baja 9 puntos con tarjetas y otros medios electrónicos. El descuento se calcula sobre el precio sin IVA.',
    campos: [din('m', 'Total de la cuenta, con IVA', 2500), op('q', '¿Dónde pagás?', 'g', [['c', 'Comercio, con débito'], ['g', 'Restaurante o bar, con tarjeta']]), op('t', 'IVA del producto', '22', [['22', '22 %'], ['10', '10 %']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribí el total de la cuenta.');
      const p = v.q === 'g' ? 9 : 2, neto = v.m / (1 + v.t / 100), d = neto * p / 100;
      return salida('Descuento', d, [['Precio sin IVA', neto], ['Puntos de IVA que bajan', p, 'num'], ['Terminás pagando', v.m - d], ['Descuento sobre el total', d / v.m * 100, 'pct']], `Te descuentan <strong>${$f(d)}</strong> y pagás ${$f(v.m - d)}. El descuento sale en el propio ticket.`);
    },
    claves: [/(descuento|devolucion).*iva|iva.*(debito|tarjeta|restaurante)/], desdeTexto: h => ({ m: primero(h) })
  });

  const credHijos = (h, disc) => h * 20 * D.bpc + disc * 40 * D.bpc;
  T({
    id: 'irpf-anual', prioridad: 13, titulo: 'IRPF anual: devolución o saldo', corto: 'Lo que te devuelven o tenés que pagar.',
    desc: 'Sumá lo que ganaste en el año, tus aportes, hijos y alquiler, y mirá si la DGI te devuelve o si te falta pagar.',
    fuentes: [F.irpfAnual, F.irpf], ayuda: `Aplica la escala anual (12 veces la mensual) a todo lo ganado en el año, con aguinaldo y salario vacacional. Las deducciones restan 14 % si ganaste hasta 180 BPC en el año (${$f(180 * D.bpc)}) y 8 % si ganaste más. Cada hijo suma 20 BPC de deducción y con discapacidad, 40. El alquiler de tu vivienda resta 8 % de lo pagado.`,
    campos: [din('x', 'Ingresos nominales del año', 1300000, 'Con aguinaldo y salario vacacional.'), din('ap', 'Aportes a BPS, FONASA y FRL', 254800), num('h', 'Hijos a cargo', 1, 'hijos', '0,5 si lo compartís.'), num('dis', 'Hijos con discapacidad', 0, 'hijos'), din('alq', 'Alquiler pagado en el año', 0, 'Con contrato escrito de un año o más.'), din('ret', 'IRPF que ya te retuvieron', 45000)],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí tus ingresos del año.');
      const b = franjas(v.x, D.irpf, 12), de = pos(v.ap) + credHijos(pos(v.h), pos(v.dis)), t = v.x <= 180 * D.bpc ? 14 : 8, a = pos(v.alq) * 0.08, i = Math.max(0, b - de * t / 100 - a), s = pos(v.ret) - i;
      return salida(s >= 0 ? 'Te devuelven' : 'Te falta pagar', Math.abs(s), [['IRPF por franjas', b], ['Deducciones', de], [`Crédito por deducciones (${t} %)`, 0 - de * t / 100], a && ['Crédito por alquiler', -a], ['IRPF del año', i], ['Ya retenido', pos(v.ret)]],
        [s >= 0 ? `La DGI te devolvería <strong>${$f(s)}</strong>.` : `Tenés un saldo a pagar de <strong>${$f(-s)}</strong>. Se puede pagar en cuotas.`, 'La campaña de declaraciones suele empezar en junio. En la web de la DGI vas a encontrar un borrador ya hecho.']);
    },
    claves: [/(devolu|devuel|declaracion|anual).*irpf|irpf.*(anual|devolu|devuel|declaracion)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'irpf-independiente', prioridad: 12, titulo: 'IRPF para profesionales e independientes', corto: 'Con el 30 % de gastos que reconoce la DGI.',
    desc: 'Si facturás servicios personales, calculá el IRPF del año y cuánto separar en cada anticipo bimestral.',
    fuentes: [T7, F.irpf], ayuda: `De lo facturado sin IVA se resta 30 % por gastos, sin comprobantes. Al resto se le aplica la escala anual y las deducciones restan 14 % o 8 % según el ingreso. Si facturás más de 4.000.000 de UI (${$f(4e6 * D.ui)}) pasás a IRAE. ${notaBPC}`,
    campos: [din('x', 'Facturación por mes, sin IVA', 120000), num('m', 'Meses que facturás', 12, 'meses'), din('ap', 'Aportes por mes (BPS, FONASA, caja y fondo)', 18000), num('h', 'Hijos a cargo', 0, 'hijos')],
    calcular(v) {
      const x = pos(v.x) * pos(v.m); if (!x) return error('Escribí cuánto facturás.');
      const base = x * 0.7, b = franjas(base, D.irpf, 12), de = pos(v.ap) * v.m + credHijos(pos(v.h), 0), t = x <= 180 * D.bpc ? 14 : 8, i = Math.max(0, b - de * t / 100);
      return salida('IRPF del año', i, [['Facturado sin IVA', x], ['Menos 30 % de gastos', base], ['IRPF por franjas', b], [`Crédito por deducciones (${t} %)`, 0 - de * t / 100], ['Para cada bimestre', i / 6], ['Porcentaje de lo facturado', i / x * 100, 'pct']], [`Pagarías cerca de <strong>${$f(i)}</strong> en el año: separá ${$f(i / v.m)} por mes.`, x > 4e6 * D.ui ? 'Pasás el límite para pagar IRPF: te corresponde IRAE.' : '']);
    },
    claves: [/irpf.*(profesional|independ|factur|honorari|servicios)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'irpf-alquileres', prioridad: 14, titulo: 'IRPF por alquilar una propiedad', corto: 'El 10,5 % por mes y el 12 % final.',
    desc: 'Si cobrás un alquiler, calculá el anticipo de IRPF, el impuesto final con tus gastos y si te corresponde la exoneración.',
    fuentes: [T7, F_ALQ], ayuda: `Cada mes se anticipa 10,5 % de lo cobrado. El impuesto final es 12 % sobre el alquiler menos la contribución inmobiliaria, Primaria, la comisión de la administradora y los honorarios del contrato con su IVA. Si en el año cobrás hasta 40 BPC (${$f(40 * D.bpc)}), tenés pocas rentas más y autorizás levantar el secreto bancario, podés pedir la exoneración.`,
    campos: [din('a', 'Alquiler que cobrás por mes', 25000), num('m', 'Meses alquilados en el año', 12, 'meses'), din('g', 'Contribución, Primaria y comisiones del año', 30000)],
    calcular(v) {
      const x = pos(v.a) * pos(v.m); if (!x) return error('Escribí el alquiler.');
      const an = x * 0.105, i = pos(x - pos(v.g)) * 0.12, ex = x <= 40 * D.bpc;
      return salida('IRPF del año', i, [['Alquileres cobrados', x], ['Anticipo por mes (10,5 %)', v.a * 0.105], ['Anticipos del año', an], [an > i ? 'Te devolverían' : 'Faltaría pagar', Math.abs(an - i)], ['Límite para la exoneración', 40 * D.bpc]], [`El impuesto final sería de <strong>${$f(i)}</strong>, el ${n(i / x * 100, 1)} % de lo que cobrás.`, ex ? 'Estás por debajo de 40 BPC: averiguá la constancia de exoneración en la DGI.' : 'Pasás de 40 BPC en el año, así que no hay exoneración.']);
    },
    claves: [/irpf.*alquil|alquil.*(irpf|impuesto)/], desdeTexto: h => ({ a: primero(h) })
  });

  const TASAS = { p1: ['Pesos, hasta 1 año', 5.5], p3: ['Pesos, de 1 a 3 años', 2.5], p9: ['Pesos, más de 3 años', 0.5], u1: ['UI, hasta 1 año', 10], u3: ['UI, de 1 a 3 años', 7], u9: ['UI, más de 3 años', 5], d1: ['Dólares, hasta 1 año', 12], d9: ['Dólares, más de 3 años', 7] };
  T({
    id: 'irpf-intereses', prioridad: 28, titulo: 'IRPF de intereses y plazos fijos', corto: 'La tasa cambia por moneda y plazo.',
    desc: 'Calculá cuánto IRPF te retiene el banco de los intereses de un depósito, según la moneda y el plazo.',
    fuentes: [F.capital], ayuda: 'El banco retiene el impuesto y no tenés que hacer nada. En pesos y a plazos largos se paga menos. Las letras del Banco Central y los títulos públicos están exonerados. Para dólares entre 1 y 3 años no pudimos confirmar la tasa, por eso no está.',
    campos: [din('c', 'Capital', 200000), pct('t', 'Tasa anual', 5), num('m', 'Meses', 12, 'meses'), op('q', 'Moneda y plazo', 'p1', Object.entries(TASAS).map(([k, x]) => [k, x[0]]))],
    calcular(v) {
      if (!(v.c > 0)) return error('Escribí el capital.');
      const i = v.c * pos(v.t) / 100 * pos(v.m) / 12, t = TASAS[v.q][1], x = i * t / 100;
      return salida('Interés en la mano', i - x, [['Interés bruto', i], [`IRPF (${n(t)} %)`, 0 - x], ['Tasa anual después del impuesto', v.t * (1 - t / 100), 'pct']], `De ${$f(i)} de interés te retienen ${$f(x)} y te quedan <strong>${$f(i - x)}</strong>.`);
    },
    claves: [/irpf.*(interes|deposito|plazo)|impuesto.*(interes|plazo fijo)/], desdeTexto: h => ({ c: primero(h) })
  });

  T({
    id: 'irpf-dividendos', prioridad: 40, titulo: 'IRPF de dividendos y utilidades', corto: 'El 7 % cuando retirás ganancias.',
    desc: 'Calculá el IRPF que se paga al retirar utilidades de una empresa uruguaya que paga IRAE.',
    fuentes: [F.capital, T7], ayuda: 'Los dividendos y las utilidades de contribuyentes de IRAE pagan 7 %. Las unipersonales chicas pueden estar exoneradas: consultalo con tu contador.',
    campos: [din('x', 'Utilidades a retirar', 500000)],
    calcular(v) { if (!(v.x > 0)) return error('Escribí el monto.'); return salida('IRPF', v.x * 0.07, [['Utilidades', v.x], ['Recibís', v.x * 0.93]], `Pagás <strong>${$f(v.x * 0.07)}</strong> y te quedan ${$f(v.x * 0.93)}.`); },
    claves: [/dividend|utilidades/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'irpf-exterior', prioridad: 30, titulo: 'IRPF de inversiones en el exterior', corto: 'Intereses y dividendos de cuentas de afuera.',
    desc: 'Si cobrás intereses o dividendos de una cuenta en otro país, calculá el IRPF que se paga en Uruguay.',
    fuentes: [F.capital, T7], ayuda: `Los rendimientos del exterior pagan 12 %, u 8 % cuando los retiene un agente designado por la DGI. El impuesto pagado afuera se puede descontar, con el límite de lo que se pagaría acá. ${noResidentes}`,
    campos: [usd('x', 'Intereses y dividendos del año', 1500), usd('p', 'Impuesto pagado en el otro país', 225), op('r', '¿Quién paga el impuesto?', '12', [['12', 'Lo pago yo'], ['8', 'Lo retiene un agente']])],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí cuánto cobraste.'); const b = v.x * v.r / 100, c = Math.min(b, pos(v.p)), i = b - c;
      return salida('IRPF a pagar', i, [[`Impuesto (${v.r} %)`, b, 'usd'], ['Crédito por lo pagado afuera', 0 - c, 'usd'], ['En pesos', i * D.dolar]], i ? `Pagarías <strong>${us(i)}</strong> en Uruguay.` : 'Lo que pagaste afuera cubre el impuesto uruguayo.', { f: 'usd' });
    },
    claves: [/(exterior|afuera|extranjero).*(irpf|impuesto|dividend|inversion)|irpf.*exterior/]
  });

  T({
    id: 'irpf-venta-inmueble', prioridad: 20, titulo: 'IRPF por vender una propiedad', corto: 'El 12 % de la ganancia y cuándo no se paga.',
    desc: 'Calculá el IRPF al vender una casa o apartamento, con el valor de compra ajustado y la opción para propiedades viejas.',
    fuentes: [T7, F.itp], ayuda: `Se paga 12 % sobre la ganancia: el precio de venta menos el de compra ajustado por UI, los gastos y las mejoras. Si compraste antes del 1 de julio de 2007 podés optar por 15 % del precio como ganancia, o sea 1,8 % (o del valor de Catastro, si es mayor). Podés pedir la exoneración si era tu vivienda permanente, vale hasta 1.200.000 UI (${$f(1.2e6 * D.ui)}) y usás al menos la mitad en comprar otra, de hasta 1.800.000 UI, dentro de 12 meses.`,
    campos: [din('ven', 'Precio de venta', 6000000), din('com', 'Precio de compra', 3500000), pct('aj', 'Cuánto subió la UI desde la compra', 40), din('mej', 'Mejoras y gastos con factura', 200000), siNo('v', '¿Compraste antes de julio de 2007?'), siNo('ex', '¿Es tu vivienda y vas a comprar otra?')],
    calcular(v) {
      if (!(v.ven > 0)) return error('Escribí el precio de venta.');
      const cos = pos(v.com) * (1 + pos(v.aj) / 100) + pos(v.mej), itp = v.ven * 0.02, real = pos(v.ven - cos - itp) * 0.12, fic = v.ven * 0.018, i0 = v.v === 'si' ? Math.min(real, fic) : real, ex = v.ex === 'si' && v.ven <= 1.2e6 * D.ui;
      return salida('IRPF estimado', ex ? 0 : i0, [['Costo ajustado y mejoras', cos], ['ITP que paga quien vende (2 %)', itp], ['IRPF sobre la ganancia real', real], v.v === 'si' && ['IRPF con la opción de 1,8 %', fic], ex && ['Ahorro por la exoneración', i0]], [ex ? 'Podrías estar <strong>exonerado</strong>, si reinvertís al menos la mitad en otra vivienda de hasta 1.800.000 UI dentro de 12 meses.' : `Pagarías cerca de <strong>${$f(i0)}</strong>.`, 'El ITP se calcula en realidad sobre el valor real de Catastro, que suele ser menor al precio. El escribano hace la cuenta final.']);
    },
    claves: [/(vend|venta).*(casa|propiedad|inmueble|apartamento|terreno)/], desdeTexto: h => ({ ven: h.montos[0], com: h.montos[1] })
  });

  T({
    id: 'itp', prioridad: 22, titulo: 'ITP: impuesto al comprar o vender una propiedad', corto: 'Paga 2 % cada parte sobre el valor de Catastro.',
    desc: 'Calculá el Impuesto a las Trasmisiones Patrimoniales de una compraventa o una herencia.',
    fuentes: [F.itp], ayuda: 'En una compraventa pagan 2 % quien vende y 2 % quien compra. En una herencia, los hijos, nietos, padres y abuelos pagan 3 % y el resto, 4 %. Se calcula sobre el valor real de Catastro actualizado, no sobre el precio.',
    campos: [din('x', 'Valor real de Catastro', 2500000, 'Está en la cédula catastral.'), op('q', 'Operación', 'c', [['c', 'Compraventa'], ['h', 'Herencia: hijos, nietos, padres o abuelos'], ['o', 'Herencia: otros']])],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí el valor de Catastro.'); const t = { c: 4, h: 3, o: 4 }[v.q], x = v.x * t / 100;
      return salida('ITP total', x, v.q === 'c' ? [['Paga quien compra (2 %)', x / 2], ['Paga quien vende (2 %)', x / 2]] : [['Tasa', t, 'pct']], v.q === 'c' ? `Entre los dos pagan <strong>${$f(x)}</strong>: ${$f(x / 2)} cada parte.` : `Los herederos pagan <strong>${$f(x)}</strong>. Hay un año desde el fallecimiento para pagarlo sin recargos.`);
    },
    claves: [/\bitp\b|trasmisiones|transmisiones/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'herencia', prioridad: 23, titulo: 'Costo de una sucesión', corto: 'ITP, honorarios y partes de cada heredero.',
    desc: 'Estimá cuánto cuesta tramitar una herencia con inmuebles: el impuesto, los honorarios y lo que le queda a cada hijo.',
    fuentes: [F.itp], ayuda: 'En Uruguay no hay un impuesto a toda la herencia: se paga ITP por los inmuebles. El impuesto se calcula al 3 %, que es lo que pagan hijos y padres; el resto paga 4 %. Los honorarios se pactan con el abogado o el escribano; el porcentaje viene como referencia y lo podés cambiar. No separa la parte ganancial del cónyuge.',
    campos: [din('cat', 'Valor de Catastro de los inmuebles', 2500000), din('merc', 'Valor de mercado de toda la herencia', 5000000), pct('hon', 'Honorarios del trámite', 6), num('k', 'Herederos en partes iguales', 2, 'personas')],
    calcular(v) {
      const k = entero(v.k); if (!(v.merc > 0 && k)) return error('Completá el valor y los herederos.');
      const itp = pos(v.cat) * 0.03, h = v.merc * pos(v.hon) / 100 * 1.22, t = itp + h;
      return salida('Costo del trámite', t, [['ITP (3 %)', itp], ['Honorarios con IVA', h], ['Costo por heredero', t / k], ['Le queda a cada uno', (v.merc - t) / k]], `El trámite costaría cerca de <strong>${$f(t)}</strong>, el ${n(t / v.merc * 100, 1)} % de la herencia. Pedí más de un presupuesto.`);
    },
    claves: [/herenci|sucesion|heredar/], desdeTexto: h => ({ merc: primero(h) })
  });

  T({
    id: 'credito-alquiler', prioridad: 18, titulo: 'Descontar el alquiler del IRPF', corto: 'Recuperás 8 % de lo que pagaste.',
    desc: 'Si alquilás tu vivienda, calculá cuánto podés recuperar en la declaración de IRPF.',
    fuentes: [F.irpfAnual, T7], ayuda: 'El crédito es 8 % de lo pagado en el año. Hace falta un contrato escrito de un año o más, que sea tu vivienda permanente e identificar a quien te alquila. No puede superar el IRPF que te tocaba pagar.',
    campos: [din('a', 'Alquiler por mes', 22000), num('m', 'Meses pagados', 12, 'meses'), din('i', 'IRPF que pagaste en el año', 45000)],
    calcular(v) { const x = pos(v.a) * pos(v.m) * 0.08; if (!x) return error('Escribí el alquiler.'); const r = Math.min(x, pos(v.i)); return salida('Recuperás hasta', r, [['Alquiler del año', v.a * v.m], ['Crédito de 8 %', x], ['IRPF pagado', pos(v.i)]], r < x ? `El tope es lo que pagaste de IRPF: <strong>${$f(r)}</strong>.` : `Podés recuperar <strong>${$f(r)}</strong> presentando la declaración.`); },
    claves: [/(descontar|deducir|credito).*alquiler/], desdeTexto: h => ({ a: primero(h) })
  });

  T({
    id: 'credito-hipoteca-irpf', prioridad: 32, titulo: 'Descontar la hipoteca del IRPF', corto: 'Las cuotas suman hasta 36 BPC de deducción.',
    desc: 'Si pagás un préstamo por tu única vivienda, mirá cuánto te baja el IRPF del año.',
    fuentes: [{ t: 'Datos Uruguay: deducción por hipoteca', url: 'https://datosuruguay.com/devolucion-irpf/hipoteca' }, T7], ayuda: `Las cuotas del año entran como deducción hasta 36 BPC (${$f(36 * D.bpc)}). De eso se resta 14 % si ganaste hasta 180 BPC y 8 % si ganaste más. La vivienda no puede haber costado más de 1.000.000 de UI (${$f(1e6 * D.ui)}).`,
    campos: [din('c', 'Cuota por mes', 25000), num('m', 'Cuotas pagadas en el año', 12, 'cuotas'), din('x', 'Ingresos nominales del año', 1300000)],
    calcular(v) { const p = pos(v.c) * pos(v.m); if (!p) return error('Escribí la cuota.'); const d = Math.min(p, 36 * D.bpc), t = v.x <= 180 * D.bpc ? 14 : 8; return salida('Baja tu IRPF en', d * t / 100, [['Pagaste en cuotas', p], ['Se toma como deducción', d], ['Porcentaje', t, 'pct']], `Tu IRPF del año baja hasta <strong>${$f(d * t / 100)}</strong>, si es tu única vivienda.`); },
    claves: [/hipoteca.*irpf|irpf.*hipoteca/], desdeTexto: h => ({ c: primero(h) })
  });

  const PAT = { auto: ['Auto usado', 4.5], cero: ['Auto 0 km', 5], e25: ['Eléctrico empadronado hasta 2025', 2.25], e26: ['Eléctrico empadronado en 2026', 3], e27: ['Eléctrico 0 km en 2027', 0] };
  T({
    id: 'patente', prioridad: 11, titulo: 'Calculadora de patente 2027', corto: 'Auto usado, 0 km o eléctrico, con descuentos.',
    desc: 'Estimá la patente 2027 de tu auto según su valor, con 20 % de descuento al contado o 10 % por pagar en fecha.',
    fuentes: [F_SUCIVE], ayuda: `La patente es igual en los 19 departamentos. Un usado paga 4,5 % del valor de mercado que fija SUCIVE y un 0 km, 5 % del precio sin IVA. Los eléctricos pagan entre 2,25 % y 5 %. Para autos de 1992 en adelante el mínimo es ${$f(D.patenteMinima)}. Pagando el año junto hay 20 % de descuento y en cuotas en fecha, 10 %.`,
    campos: [op('q', 'Vehículo', 'auto', Object.entries(PAT).map(([k, x]) => [k, x[0]])), din('x', 'Valor del vehículo', 600000, 'El de SUCIVE. En un 0 km, el precio sin IVA.')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí el valor del vehículo.');
      const u = v.x / D.dolar, t = v.q === 'e27' ? (u < 19000 ? 3 : u <= 25000 ? 4 : 5) : PAT[v.q][1], x = Math.max(v.x * t / 100, D.patenteMinima);
      return salida('Pagando el año junto', x * 0.8, [['Tasa', t, 'pct'], ['Patente sin descuento', x], ['Cada una de 6 cuotas en fecha', x * 0.9 / 6], ['Ahorro al contado contra cuotas', x * 0.1]], `La patente es de ${$f(x)}. Al contado pagás <strong>${$f(x * 0.8)}</strong> y en seis cuotas en fecha, ${$f(x * 0.9)}.`);
    },
    claves: [/patente|sucive/], desdeTexto: h => ({ x: primero(h), q: /electric/.test(h.texto) ? 'e25' : /0 ?km|cero/.test(h.texto) ? 'cero' : 'auto' })
  });

  T({
    id: 'compras-exterior', prioridad: 11, titulo: 'Impuestos por comprar en el exterior', corto: 'Franquicia de US$ 800 y régimen de 60 %.',
    desc: 'Calculá cuánto pagás por una compra en Temu, Amazon, AliExpress u otra tienda, y si te conviene usar la franquicia.',
    fuentes: [F_ADU, { t: 'Cambio Uruguay: franquicia', url: 'https://cambio-uruguay.com/franquicia-aduana-uruguay' }], ayuda: 'Cada persona tiene US$ 800 por año en hasta tres envíos. Con la franquicia no hay aranceles, pero se paga 22 % de IVA. Las compras de Estados Unidos de hasta US$ 200 no pagan IVA: si se pasan, se paga sobre todo. Sin franquicia se paga 60 % de la factura, con un mínimo de US$ 20. No incluye el cargo del correo.',
    campos: [usd('x', 'Total de la factura', 120, 'Producto, impuestos de allá y envío que cobra la tienda.'), op('o', '¿De dónde viene?', 'o', [['o', 'China, Europa u otro'], ['u', 'Estados Unidos']]), usd('u', 'Franquicia ya usada este año', 0), num('e', 'Envíos ya usados este año', 0, 'envíos')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí el total de la factura.');
      const cabe = pos(v.u) + v.x <= 800 && entero(v.e) < 3, iva = v.o === 'u' && v.x <= 200 ? 0 : v.x * 0.22, p = Math.max(20, v.x * 0.6), t = cabe ? iva : p;
      return salida('Impuesto', t, [['En pesos', t * D.dolar], ['Costo final', v.x + t, 'usd'], cabe && ['Sin usar la franquicia pagarías', p, 'usd'], cabe && ['Te queda de franquicia', 800 - pos(v.u) - v.x, 'usd'], cabe && ['Envíos que te quedan', 2 - entero(v.e), 'num']],
        [cabe ? `Usando la franquicia pagás <strong>${us(t)}</strong> de IVA${iva ? '' : ', porque viene de Estados Unidos y no pasa de US$ 200'}.` : `Esta compra no entra en la franquicia: pagás <strong>${us(t)}</strong>.`, 'Sumale el cargo del correo o de la empresa que lo trae.'], { f: 'usd' });
    },
    claves: [/franquicia|exterior|amazon|temu|aliexpress|shein|importar|aduana/], desdeTexto: h => ({ x: primero(h), o: /amazon|estados unidos|eeuu/.test(h.texto) ? 'u' : 'o' })
  });

  T({
    id: 'recargos-bps', prioridad: 26, titulo: 'Multas y recargos por atraso en BPS', corto: 'Lo que suma pagar tarde los aportes.',
    desc: 'Calculá la multa y los recargos por pagar tarde una factura del BPS, según los días de atraso.',
    fuentes: [{ t: 'BPS: multas y recargos por mora', url: 'https://www.bps.gub.uy/18132/multas-y-recargos-por-mora.html' }], ayuda: 'Si presentaste la nómina en fecha, la multa es 2,5 % hasta el quinto día hábil, 5 % hasta 90 días y 10 % después. Si no la presentaste, el doble. Los recargos son mensuales y se capitalizan cada cuatro meses. La tasa cambia: viene cargada con 0,80 %.',
    campos: [din('x', 'Aportes sin pagar', 15000), num('d', 'Días de atraso', 45, 'días'), siNo('nom', '¿Presentaste la nómina en fecha?', 'si'), pct('r', 'Recargo por mes', 0.8)],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí la deuda.'); const d = pos(v.d), m = (d <= 7 ? 2.5 : d <= 90 ? 5 : 10) * (v.nom === 'si' ? 1 : 2), k = d / 30, r = pos(v.r) / 100, rec = v.x * (Math.pow(1 + 4 * r, Math.floor(k / 4)) * (1 + r * (k % 4)) - 1), mu = d ? v.x * m / 100 : 0;
      return salida('Total a pagar', v.x + mu + rec, [['Deuda original', v.x], [`Multa (${n(m)} %)`, mu], ['Recargos', rec]], `Por ${n(d)} días de atraso se suman <strong>${$f(mu + rec)}</strong>. Un convenio con el BPS permite pagarlo en cuotas.`);
    },
    claves: [/(multa|recargo|mora|atras).*bps|bps.*(multa|recargo|mora|atras|deuda)/], desdeTexto: h => ({ x: primero(h), d: h.dias })
  });
})();
