/* Costa Rica: casa, carro, recibos, trámites y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, pago, ipv, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d));
  const F_ALQ = { t: 'Siempre al Día: inflación y alquileres', url: 'https://siemprealdia.co/costa-rica/impuestos/ipc-costa-rica/' };
  const F_LUZ = { t: 'Aresep: tarifas de electricidad', url: 'https://aresep.go.cr/electricidad/tarifas/' };
  const F_BONO = { t: 'BANHVI: montos del bono según ingreso', url: 'http://www.banhvi.fi.cr/bono/montos_segun_ingreso_familiar.aspx' };
  const F_CASA = { t: 'El Financiero: gastos de tener una casa', url: 'https://www.elfinancierocr.com/economia-y-politica/en-busca-de-casa-analice-estos-tres-o-mas-gastos/2LINWDITAFD3TJWZKFTPCMI22Y/story/' };

  T({
    id: 'aumento-de-alquiler', prioridad: 9, titulo: 'Aumento de alquiler en Costa Rica', tituloCorto: 'Aumento de alquiler', corto: 'El máximo legal para vivienda.',
    desc: 'Calculá el máximo que te pueden subir el alquiler de vivienda, según la inflación y la moneda del contrato.',
    fuentes: [F_ALQ], ayuda: `En vivienda y en colones, el aumento es una vez por año y no puede pasar de la inflación de los últimos doce meses: ${n(D.inflacion)}% a noviembre de 2026. Si la inflación es negativa no hay aumento. Si el contrato está en dólares, no hay reajuste. En locales comerciales manda lo que diga el contrato.`, campos: [din('a', 'Alquiler actual', 300000), op('m', 'Moneda del contrato', 'c', [['c', 'Colones'], ['d', 'Dólares']]), pct('i', 'Inflación de doce meses', D.inflacion)],
    calcular(v) { if (!(v.a > 0)) return error('Escribí tu alquiler.'); const x = v.m === 'c' ? v.a * pos(v.i) / 100 : 0; return salida('Alquiler nuevo máximo', v.a + x, [['Aumento por mes', x], ['En el año', x * 12]], x ? `Te pueden subir hasta <strong>${$f(x)}</strong> por mes.` : 'No corresponde aumento.'); },
    claves: [/(aumento|subir|suben|reajuste).*alquiler|alquiler.*(aumento|subir|suben)/], desdeTexto: h => ({ a: primero(h) })
  });
  T({
    id: 'entrar-a-alquilar', prioridad: 12, titulo: 'Cuánto necesitás para alquilar', corto: 'Primer mes, depósito y mudanza.',
    desc: 'Sumá el primer mes, el depósito de garantía, la mudanza y lo que falta para entrar a un alquiler.',
    fuentes: [F_ALQ], ayuda: 'Lo habitual es pagar el primer mes por adelantado y un depósito igual a un mes, que se devuelve al salir si no hay daños ni deudas. Pedí recibo y dejá el estado de la casa por escrito.', campos: [din('a', 'Alquiler por mes', 300000), num('d', 'Meses de depósito', 1, 'meses'), din('m', 'Mudanza', 60000), din('o', 'Muebles, conexiones y otros', 150000), din('i', 'Ingreso neto del hogar', 1000000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribí el alquiler.'); const d = v.a * pos(v.d), t = v.a + d + pos(v.m) + pos(v.o); return salida('Necesitás para entrar', t, [['Primer mes', v.a], ['Depósito', d], ['Mudanza y otros', pos(v.m) + pos(v.o)], v.i > 0 && ['Parte de tu ingreso', v.a / v.i * 100, 'pct']], [`Tené listos <strong>${$f(t)}</strong>.`, v.i > 0 && v.a / v.i > 0.35 ? 'El alquiler se lleva más de un tercio de tu ingreso.' : '']); },
    claves: [/(entrar|necesito).*alquil|deposito de garantia/], desdeTexto: h => ({ a: primero(h) })
  });
  T({
    id: 'alquilar-o-comprar', prioridad: 15, titulo: 'Alquilar o comprar casa', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compará comprar con préstamo y seguir alquilando con la prima invertida.',
    fuentes: [F_CASA], ayuda: 'Comprar suma cuotas, gastos de compra (4%), impuesto de 0,25% y mantenimiento de 1% por año, y al final te queda la casa menos la deuda. Alquilando, invertís la prima y la diferencia de cada mes. Son supuestos: cambialos.', campos: [din('p', 'Precio de la casa', 60000000), din('a', 'Alquiler parecido', 320000), pct('i', 'Prima', 20), pct('t', 'Tasa del préstamo', 8.5), num('y', 'Años que te quedarías', 10, 'años'), pct('s', 'La casa sube por año', 1.5), pct('r', 'Rendimiento de tus ahorros', 3.5)],
    calcular(v) {
      const k = Math.min(50, entero(v.y)) * 12; if (!(v.p > 0 && v.a > 0 && k)) return error('Completá precio, alquiler y años.'); const m = v.p * (1 - Math.min(100, pos(v.i)) / 100), i = pos(v.t) / 1200, q = pago(m, i, 300), g = v.p * 0.0125 / 12, r = pos(v.r) / 1200; let s = m, A = v.p - m + v.p * 0.04, B = 0;
      for (let j = 0; j < k; j++) { const c = (j < 300 ? q : 0) + g, al = v.a * Math.pow(1.01, Math.floor(j / 12)); if (j < 300) s = s * (1 + i) - q; A *= 1 + r; B *= 1 + r; if (c > al) A += c - al; else B += al - c; }
      const com = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - pos(s) + B, d = com - A; return salida('Te deja mejor', d > 0 ? 'Comprar' : 'Alquilar', [['Si comprás, tenés', $f(com), 'texto'], ['Si alquilás, tenés', $f(A), 'texto'], ['Cuota a 25 años, con gastos', $f(q + g), 'texto']], `La diferencia es de <strong>${$f(Math.abs(d))}</strong> en ${n(v.y)} años.`, { f: 'texto' });
    },
    claves: [/alquilar o comprar|comprar o alquilar/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });
  T({
    id: 'gastos-compra-casa', prioridad: 13, titulo: 'Gastos de comprar una casa', corto: 'Traspaso, registro, timbres y notario.',
    desc: 'Calculá los gastos de traspaso de una propiedad: impuesto, Registro Nacional, timbres, notario e hipoteca.',
    fuentes: [F_CASA], ayuda: 'El impuesto de traspaso es de 1,5% y el derecho de registro de 0,5%, sobre el mayor entre el precio y el valor fiscal. Timbres y honorarios son aproximados: los honorarios bajan por tramos en montos altos y llevan 13% de IVA. Pedí una proforma al notario.', campos: [din('p', 'Precio o valor fiscal, el mayor', 60000000), pct('t', 'Timbres', 0.4), pct('h', 'Honorarios del notario', 1.5), din('m', 'Hipoteca, si hay', 48000000), pct('g', 'Gastos de la hipoteca', 2)],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el precio.'); const a = v.p * 0.015, b = v.p * 0.005, c = v.p * pos(v.t) / 100, d = v.p * pos(v.h) / 100 * 1.13, e = pos(v.m) * pos(v.g) / 100, t = a + b + c + d + e; return salida('Gastos', t, [['Impuesto de traspaso', a], ['Registro', b], ['Timbres', c], ['Notario con IVA', d], e && ['Hipoteca', e], ['Sobre el precio', t / v.p * 100, 'pct']], `Sumá cerca de <strong>${$f(t)}</strong> al precio.`); },
    claves: [/gastos?.*(compr|traspaso|escritura).*|traspaso.*(casa|propiedad|lote)/], desdeTexto: h => ({ p: primero(h) })
  });
  const BONO = [[161673, 9700000], [323346, 9700000], [485019, 9631000], [646692, 9563000], [808365, 9125000], [970038, 8687000], [1131711, 8249000], [1293384, 7812000], [1455057, 7374000], [1616730, 6936000], [1778403, 6498000], [1940076, 6061000]];
  T({
    id: 'bono-de-vivienda', prioridad: 11, titulo: 'Bono de vivienda según tu ingreso', tituloCorto: 'Bono de vivienda', corto: 'Cuánto te toca y qué falta financiar.',
    desc: 'Mirá el monto del bono familiar de vivienda que corresponde al ingreso de tu familia y cuánto te falta para la casa.',
    fuentes: [F_BONO], ayuda: `El bono baja cuando sube el ingreso familiar y no se da por encima de ${$f(1940076)} por mes. Son los montos publicados por el BANHVI para el bono ordinario. Entre un escalón y otro el BANHVI interpola; acá tomamos el escalón que contiene tu ingreso. Se tramita en una entidad autorizada, como una mutual o un banco.`, campos: [din('g', 'Ingreso bruto familiar por mes', 600000), din('p', 'Precio de la casa o construcción', 25000000), din('a', 'Ahorro propio', 1500000)],
    calcular(v) { if (!(v.g > 0)) return error('Escribí el ingreso de tu familia.'); const e = BONO.find(x => v.g <= x[0]), b = e ? e[1] : 0, f = pos(pos(v.p) - b - pos(v.a)); return salida('Bono', b, [['Falta financiar', f], f && ['Cuota a 25 años, al 8,5%', pago(f, 0.085 / 12, 300)]], b ? `Te correspondería un bono de <strong>${$f(b)}</strong>, si cumplís los demás requisitos.` : 'Con ese ingreso no hay bono ordinario.'); },
    claves: [/bono.*(vivienda|casa)|banhvi/], desdeTexto: h => ({ g: primero(h) })
  });
  /* CNFL residencial: hasta 30 kWh se paga un monto fijo; el excedente, por bloques */
  const energia = k => { const L = D.luz; return L.fijo30 + pos(Math.min(k, 200) - 30) * L.b1 + pos(Math.min(k, 300) - 200) * L.b2 + pos(k - 300) * L.b3; };
  const ayudaLuz = `Es la tarifa residencial de la Compañía Nacional de Fuerza y Luz (San José y alrededores) de 2026 con el aumento promedio de 9,9% aprobado para 2027: la tabla exacta de cada bloque no la encontramos publicada. No incluye alumbrado público, bomberos ni IVA. Con otras empresas el precio cambia.`;
  T({
    id: 'recibo-de-luz', prioridad: 8, titulo: 'Calculadora de recibo de luz', tituloCorto: 'Recibo de luz', corto: 'CNFL 2027, según tus kWh.',
    desc: 'Estimá tu recibo de luz de 2027 con la tarifa residencial de la CNFL, según los kilovatios hora que gastás.',
    fuentes: [F_LUZ, { t: 'Delfino: tarifas eléctricas 2027', url: 'https://delfino.cr/2026/12/tarifas-electricas-residenciales-subiran-entre-un-1-3-y-un-17-2-a-partir-de-enero' }], ayuda: ayudaLuz, campos: [num('k', 'Consumo del mes', 250, 'kWh', 'Está en tu recibo.')],
    calcular(v) { const k = pos(v.k); if (!k) return error('Escribí tu consumo.'); const t = energia(k), L = D.luz; return salida('Energía del mes', t, [['Costo promedio por kWh', t / k], ['Cada kWh extra te cuesta', k < 30 ? 0 : k < 200 ? L.b1 : k < 300 ? L.b2 : L.b3], ['Si gastás 20% menos', energia(k * 0.8)], ['En el año', t * 12]], `Pagás cerca de <strong>${$f(t)}</strong>, más alumbrado e impuestos.`); },
    claves: [/\bluz\b|electricidad|cnfl|\bice\b|\bkwh\b/], desdeTexto: h => ({ k: primero(h) })
  });
  const APARATOS = [['termo', 'Ducha o termoducha', 4500], ['tanque', 'Tanque de agua caliente', 2000], ['aire', 'Aire acondicionado', 1200], ['refri', 'Refrigeradora (motor en marcha)', 150], ['cocina', 'Un disco de la cocina', 1500], ['plancha', 'Plancha', 1200], ['lava', 'Lavadora', 500], ['secadora', 'Secadora de ropa', 4000], ['tv', 'Televisor', 100], ['abanico', 'Abanico', 60], ['compu', 'Computadora', 100], ['bombillo', 'Bombillo LED', 9]];
  T({
    id: 'electrodomestico', prioridad: 17, titulo: 'Cuánto gasta cada aparato eléctrico', tituloCorto: 'Gasto de un aparato', corto: 'Ducha, aire, cocina, refri y más.',
    desc: 'Elegí un aparato y las horas de uso, y mirá cuánto suma a tu recibo de luz.',
    fuentes: [F_LUZ], ayuda: 'Las potencias son típicas: la exacta está en la etiqueta del aparato. El precio por kWh es el del bloque de 201 a 300 kWh de la CNFL estimado para 2027.', campos: [op('a', 'Aparato', 'termo', APARATOS.map(x => [x[0], x[1]])), num('w', 'Potencia, si la sabés', '', 'W', 'Vacío: usamos la típica.'), num('h', 'Horas por día', 0.5, 'horas'), num('q', 'Cantidad', 1), num('p', 'Precio por kWh', D.luz.b2, 'colones')],
    calcular(v) { const w = v.w > 0 ? v.w : APARATOS.find(x => x[0] === v.a)[2], k = w / 1000 * pos(v.h) * 30 * (entero(v.q) || 1); if (!k) return error('Escribí las horas de uso.'); return salida('Por mes', k * pos(v.p), [['Consumo', k, 'num', 'kWh'], ['Potencia usada', w, 'num', 'W'], ['Por hora de uso', w / 1000 * pos(v.p)], ['En el año', k * pos(v.p) * 12]], `Suma <strong>${$f(k * pos(v.p))}</strong> a tu recibo cada mes.`); },
    claves: [/cuanto gasta|aire acondicionado|termoducha|electrodomestico/]
  });
  T({
    id: 'gasolina', prioridad: 10, titulo: 'Precio de la gasolina y tanque lleno', tituloCorto: 'Gasolina', corto: 'Súper, regular y diésel de hoy.',
    desc: 'Mirá cuánto cuesta llenar el tanque y cuánto gastás por mes con los precios vigentes de la Aresep.',
    fuentes: [F.combustible], ayuda: `El precio es el mismo en todo el país y lo fija la Aresep. En diciembre de 2026: súper ${$f(D.super)}, regular ${$f(D.regular)} y diésel ${$f(D.diesel)} por litro. Cambia cada mes.`, campos: [op('t', 'Combustible', 'super', [['super', 'Súper'], ['regular', 'Regular'], ['diesel', 'Diésel']]), num('l', 'Litros', 45, 'litros'), num('k', 'Kilómetros por mes', 1000, 'km'), num('r', 'Rendimiento', 12, 'km por litro')],
    calcular(v) { if (!(v.l > 0 && v.r > 0)) return error('Completá litros y rendimiento.'); const p = D[v.t], m = pos(v.k) / v.r * p; return salida('Llenar el tanque', v.l * p, [['Precio por litro', p], ['Con un tanque hacés', v.l * v.r, 'num', 'km'], ['Costo por kilómetro', p / v.r], ['Gasto por mes', m]], `Con ₡10.000 cargás <strong>${n(10000 / p, 1)} litros</strong>.`); },
    claves: [/gasolina|combustible|diesel|tanque/], desdeTexto: h => ({ t: /regular/.test(h.texto) ? 'regular' : /diesel/.test(h.texto) ? 'diesel' : 'super' })
  });
  T({
    id: 'costo-viaje', prioridad: 14, titulo: 'Costo de un viaje en carro', corto: 'Gasolina, peajes y por persona.',
    desc: 'Calculá cuánto cuesta un viaje por Costa Rica con gasolina y peajes, y cuánto pone cada persona.',
    fuentes: [F.combustible, F.peajes], ayuda: `Gasolina súper a ${$f(D.super)} por litro. Peajes para carro liviano: toda la Ruta 27, ${$f(2310)} por sentido desde el 1 de enero de 2027; Braulio Carrillo (Zurquí), ${$f(250)}; Tres Ríos, ${$f(70)}.`, campos: [num('k', 'Kilómetros de ida', 100, 'km'), siNo('v', '¿Ida y vuelta?', 'si'), num('r', 'Rendimiento', 12, 'km por litro'), din('p', 'Peajes por sentido', 2310), num('q', 'Personas', 2)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completá kilómetros y rendimiento.'); const x = v.v === 'si' ? 2 : 1, g = v.k * x / v.r * D.super, t = g + pos(v.p) * x; return salida('Costo del viaje', t, [['Gasolina', g], ['Peajes', pos(v.p) * x], ['Litros', v.k * x / v.r, 'num'], ['Por persona', t / (entero(v.q) || 1)]], `El viaje cuesta <strong>${$f(t)}</strong>.`); },
    claves: [/viaje/], desdeTexto: h => ({ k: primero(h) })
  });
  const P27 = [['escazu', 'Escazú', 380], ['sanrafael', 'San Rafael', 580], ['atenas', 'Atenas', 770], ['pozon', 'Pozón (Orotina)', 580]];
  T({
    id: 'peajes-ruta-27', prioridad: 16, titulo: 'Peajes de la Ruta 27 en 2027', tituloCorto: 'Peajes de la Ruta 27', corto: 'De San José a Caldera, tramo por tramo.',
    desc: 'Sumá los peajes de la Ruta 27 para carro liviano con las tarifas que rigen desde el 1 de enero de 2027.',
    fuentes: [F.ruta27], ayuda: 'Son las cuatro casetas principales para vehículos livianos. Hay cobros más bajos en rampas: Ciudad Colón ₡190, La Guácima ₡430 y Siquiares ₡450.', campos: [op('h', 'Vas de San José hasta', 'pozon', [['escazu', 'Santa Ana'], ['sanrafael', 'La Garita'], ['atenas', 'Atenas y Orotina'], ['pozon', 'Caldera, Puntarenas o Jacó']]), siNo('v', '¿Ida y vuelta?', 'si'), num('m', 'Viajes por mes', 1, 'viajes')],
    calcular(v) { const L = P27.slice(0, P27.findIndex(x => x[0] === v.h) + 1), s = L.reduce((a, x) => a + x[2], 0), t = s * (v.v === 'si' ? 2 : 1); return salida('Peajes del viaje', t, [...L.map(x => [x[1], x[2]]), ['Por mes', t * (entero(v.m) || 1)]], `Pagás <strong>${$f(t)}</strong> por viaje.`); },
    claves: [/peaje|ruta 27|caldera/]
  });
  T({
    id: 'costo-carro', prioridad: 18, titulo: 'Cuánto cuesta tener carro', corto: 'Gasolina, marchamo, seguro y desgaste.',
    desc: 'Sumá todos los gastos de tu carro en el año y mirá cuánto te cuesta por mes y por kilómetro.',
    fuentes: [F.combustible, F.marchamo, F.soa], ayuda: `El marchamo se estima con el valor fiscal. La revisión técnica de un liviano cuesta hasta ${$f(D.dekra)} (tarifa de 2025).`, campos: [din('v', 'Valor del carro', 6000000), num('k', 'Kilómetros por año', 12000, 'km'), num('r', 'Rendimiento', 12, 'km por litro'), din('s', 'Seguro voluntario por año', 300000), din('m', 'Mantenimiento y llantas por año', 350000), din('p', 'Parqueos y peajes por mes', 20000), pct('d', 'Pierde de valor por año', 8)],
    calcular(v) { if (!(v.v > 0 && v.k > 0 && v.r > 0)) return error('Completá valor, kilómetros y rendimiento.'); const g = v.k / v.r * D.super, m = ipv(v.v) + D.marchamo.soaAuto + D.marchamo.otros, o = pos(v.s) + pos(v.m) + pos(v.p) * 12 + D.dekra, d = v.v * pos(v.d) / 100, t = g + m + o + d; return salida('Por mes', t / 12, [['Gasolina, año', g], ['Marchamo estimado', m], ['Seguro, taller, parqueo y revisión', o], ['Pérdida de valor', d], ['Total del año', t], ['Por kilómetro', t / v.k]], `Tu carro te cuesta <strong>${$f(t / 12)}</strong> por mes.`, { barra: [['Gasolina', g, COR.c], ['Marchamo', m, COR.b], ['Otros', o, COR.a], ['Valor', d, COR.d]] }); },
    claves: [/cuesta.*(tener|mantener).*(carro|auto)/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'carro-electrico', prioridad: 20, titulo: 'Carro eléctrico o de gasolina', corto: 'En cuántos años recuperás la diferencia.',
    desc: 'Compará el gasto en electricidad y en gasolina, y mirá cuándo se paga la diferencia de precio.',
    fuentes: [F.combustible, F_LUZ], ayuda: 'Con tarifa residencial, cargar en casa suele caer en los bloques más caros. Si tu empresa tiene tarifa horaria, cargar de noche cuesta mucho menos. El ahorro de mantenimiento es un supuesto.', campos: [din('d', 'Diferencia de precio', 5000000), num('k', 'Kilómetros por año', 15000, 'km'), num('r', 'Rendimiento a gasolina', 12, 'km por litro'), num('e', 'Consumo eléctrico', 16, 'kWh cada 100 km'), num('p', 'Precio por kWh', D.luz.b3, 'colones'), din('m', 'Ahorro de mantenimiento por año', 150000)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completá los kilómetros.'); const g = v.k / v.r * D.super, e = v.k / 100 * pos(v.e) * pos(v.p), a = g - e + pos(v.m); if (a <= 0) return error('Con esos datos el eléctrico no ahorra.'); return salida('Ahorrás por año', a, [['Gasolina', g], ['Electricidad', e], ['Recuperás la diferencia en', pos(v.d) / a, 'num', 'años']], `Ahorrás <strong>${$f(a / 12)}</strong> por mes.`); },
    claves: [/carro electrico|electrico o (a )?gasolina/]
  });
  T({
    id: 'traspaso-de-carro', prioridad: 13, titulo: 'Costo del traspaso de un carro', tituloCorto: 'Traspaso de carro', corto: '2,5% más timbres y notario.',
    desc: 'Calculá cuánto cuesta pasar un carro o moto a tu nombre: impuesto, timbres y honorarios del notario.',
    fuentes: [{ t: 'El Financiero: traspaso de vehículos', url: 'https://www.elfinancierocr.com/negocios/como-se-ejecuta-cuanto-cuesta-y-quien-paga-el/RWWXT7S4KRFJ3PHHOC7E47YPRU/story/' }], ayuda: 'El impuesto es de 2,5% del mayor entre el valor fiscal y el precio de venta. Los timbres suman cerca de 1% y el notario, entre 1% y 2% más IVA, con un mínimo de ₡60.500. Pedí una proforma.', campos: [din('p', 'Precio de venta', 5000000), din('v', 'Valor fiscal', 4500000), pct('t', 'Timbres', 1), pct('h', 'Honorarios', 1.5)],
    calcular(v) { const b = Math.max(pos(v.p), pos(v.v)); if (!b) return error('Escribí el precio.'); const a = b * 0.025, c = b * pos(v.t) / 100, h = Math.max(60500, b * pos(v.h) / 100) * 1.13; return salida('Costo del traspaso', a + c + h, [['Impuesto (2,5%)', a], ['Timbres', c], ['Notario con IVA', h]], `Prepará cerca de <strong>${$f(a + c + h)}</strong>.`); },
    claves: [/traspaso(?!.*(casa|propiedad|lote))/], desdeTexto: h => ({ p: primero(h) })
  });
  const M = D.multas, MUL = [['A', 'A: alcohol, exceso muy grave, sin licencia', M.A], ['B', 'B: semáforo en rojo, celular', M.B], ['C', 'C: sin cinturón, exceso de velocidad', M.C], ['D', 'D: faltas menores', M.D], ['E', 'E: restricción, mal parqueado y otras', M.E]];
  T({
    id: 'multas-de-transito', prioridad: 12, titulo: 'Multas de tránsito 2027', corto: 'Monto por categoría y 15% de descuento.',
    desc: 'Mirá cuánto cuesta cada categoría de multa de tránsito en 2027 y cuánto pagás con el descuento por pronto pago.',
    fuentes: [F.valores], ayuda: 'Las multas B, C, D y E tienen 15% de rebaja si las pagás en los primeros diez días hábiles. La A no tiene rebaja y suma 6 puntos a la licencia. Los ejemplos son orientativos: la categoría exacta está en la boleta.', campos: [op('c', 'Categoría', 'C', MUL.map(x => [x[0], x[1]])), siNo('p', '¿Pagás en los primeros 10 días hábiles?', 'si')],
    calcular(v) { const m = M[v.c], d = v.p === 'si' && v.c !== 'A' ? m * 0.15 : 0; return salida('Pagás', m - d, [['Multa completa', m], ['Descuento', -d]], d ? `Pagando a tiempo ahorrás <strong>${$f(d)}</strong>.` : v.c === 'A' ? 'Esta categoría no tiene descuento.' : 'Sin el descuento pagás la multa completa.'); },
    claves: [/multa(?!.*(hacienda|declar))/]
  });
  T({
    id: 'restriccion-vehicular', cat: 'utiles', prioridad: 9, titulo: 'Restricción vehicular en San José', tituloCorto: 'Restricción vehicular', corto: 'Qué día no podés entrar según tu placa.',
    desc: 'Poné el último número de tu placa y una fecha, y mirá si podés circular dentro de la zona de restricción de San José.',
    fuentes: [{ t: 'Teletica: restricción vehicular a fin de año', url: 'https://www.teletica.com/nacional/que-pasara-con-la-restriccion-vehicular-durante-las-vacaciones-de-fin-y-principio-de-ano_423379' }, F.valores], ayuda: 'De lunes a viernes, de 6:00 a 19:00, en el área dentro de la Circunvalación: lunes 1 y 2, martes 3 y 4, miércoles 5 y 6, jueves 7 y 8, viernes 9 y 0. Está suspendida hasta el 1 de enero de 2027 y vuelve el lunes 4. No se aplica en feriados. El MOPT también suele suspenderla en Semana Santa y en las vacaciones de medio año: confirmalo en esas fechas.',
    campos: [num('p', 'Último número de la placa', 5), dt('f', 'Fecha', '2027-01-06')],
    calcular(v) { const p = Math.floor(v.p), f = parse(v.f); if (!(p >= 0 && p <= 9 && v.p === p) || v.p === '') return error('Escribí un número del 0 al 9.'); if (!f) return error('Elegí una fecha.'); const dia = p === 0 ? 5 : Math.ceil(p / 2), D5 = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes'], fe = feriados(f.getFullYear()).find(x => +x[0] === +f), s = f < new Date(2027, 0, 4) && f >= new Date(2026, 11, 22), no = f.getDay() === dia && !fe && !s; return salida('Ese día', no ? 'No podés entrar' : 'Podés circular', [['Tu día de restricción', D5[dia], 'texto'], ['Horario', '6:00 a 19:00', 'texto'], ['Multa', $f(M.E), 'texto']], no ? 'Podés entrar antes de las 6:00 o después de las 19:00.' : fe ? `Es feriado: ${fe[1]}.` : s ? 'La restricción está suspendida esos días.' : `Tu placa tiene restricción los <strong>${D5[dia]}</strong>.`, { f: 'texto' }); },
    claves: [/restriccion|placa/], desdeTexto: h => ({ p: /\d/.test(h.texto) ? +h.texto.match(/\d(?!.*\d)/)[0] : undefined })
  });
  T({
    id: 'licencia-de-conducir', cat: 'utiles', prioridad: 16, titulo: 'Renovar la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'Costo y años de vigencia por puntos.',
    desc: 'Calculá cuánto cuesta renovar la licencia y por cuántos años te la dan según tus puntos.',
    fuentes: [{ t: 'Requisitos para renovar la licencia', url: 'https://doctoralidiaperez.cr/' }], ayuda: 'Hasta 4 puntos, la renovación cuesta ₡5.000; con más, ₡10.000. El dictamen médico es lo más caro: desde ₡20.000. La vigencia es de 6, 4 o 3 años según los puntos acumulados. El banco cobra además una comisión.', campos: [num('p', 'Puntos acumulados', 0, 'puntos'), din('d', 'Dictamen médico', 20000), din('c', 'Comisión del banco', 2000)],
    calcular(v) { const p = entero(v.p); if (p >= 12) return error('Con 12 puntos la licencia queda suspendida: consultá en el Cosevi.'); const r = p <= 4 ? 5000 : 10000, y = p <= 4 ? 6 : p <= 8 ? 4 : 3, t = r + pos(v.d) + pos(v.c); return salida('Costo', t, [['Renovación', r], ['Dictamen y comisión', t - r], ['Vigencia', y, 'num', 'años'], ['Por año', t / y]], `Pagás cerca de <strong>${$f(t)}</strong> y te dura ${y} años.`); },
    claves: [/licencia(?!.*(matern|patern))/]
  });
  const PAS = [['mig', 'En Migración, retiro ahí', 0], ['env', 'En Migración, con envío', 5763], ['cor', 'Correos de Costa Rica', 9270], ['bcr', 'Banco de Costa Rica', 11393]];
  T({
    id: 'pasaporte', cat: 'utiles', prioridad: 17, titulo: 'Costo del pasaporte', corto: 'En Migración, Correos o el BCR.',
    desc: 'Calculá cuánto cuesta sacar el pasaporte costarricense según dónde lo hagas y el precio del dólar.',
    fuentes: [{ t: 'Migración: pasaportes', url: 'https://www.migracion.go.cr/' }], ayuda: 'La tasa es de US$75 más ₡250. Correos y el banco suman su servicio: tomamos la diferencia que tenían en febrero de 2026.', campos: [op('d', '¿Dónde?', 'mig', PAS.map(x => [x[0], x[1]])), num('t', 'Precio del dólar', D.venta, 'colones'), num('q', 'Pasaportes', 1)],
    calcular(v) { if (!(v.t > 0)) return error('Escribí el precio del dólar.'); const b = 75 * v.t + 250, s = PAS.find(x => x[0] === v.d)[2], q = entero(v.q) || 1; return salida('Total', (b + s) * q, [['Tasa del pasaporte', b], ['Servicio', s]], `Cada pasaporte te sale <strong>${$f(b + s)}</strong>.`); },
    claves: [/pasaporte/]
  });
  T({
    id: 'feriados', cat: 'utiles', prioridad: 8, titulo: 'Feriados de Costa Rica 2027', corto: 'Todas las fechas y el próximo feriado.',
    desc: 'Mirá los feriados de Costa Rica, cuáles son de pago obligatorio y cuánto falta para el próximo.',
    fuentes: [F.feriados], ayuda: 'En 2027 los feriados se celebran en su día: ya no se pasan al lunes. En los de pago no obligatorio, si no trabajás y te pagan por hora, el patrono puede no pagarlos.', campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 2027 || y > 2100) return error('Escribí un año desde 2027.'); const L = feriados(y), h = new Date(); h.setHours(0, 0, 0, 0); const p = L.find(x => x[0] >= h), S = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']; return salida('Próximo feriado', p ? p[1] : 'Ya pasaron todos', [p && ['Faltan', dias(h, p[0]), 'num', 'días'], ...L.map(x => [x[1] + (x[2] ? '' : ' (pago no obligatorio)'), `${S[x[0].getDay()]} ${fecha(x[0])}`, 'texto'])], p ? `Cae el <strong>${S[p[0].getDay()]} ${fecha(p[0])}</strong>.` : '', { f: 'texto' }); },
    claves: [/feriado(?!.*(trabaj|pag))/]
  });
  T({
    id: 'dias-habiles', cat: 'utiles', prioridad: 15, titulo: 'Días hábiles en Costa Rica', corto: 'Sin fines de semana ni feriados.',
    desc: 'Contá los días hábiles entre dos fechas, o sabé qué día vence un plazo.',
    fuentes: [F.feriados], ayuda: 'No cuenta sábados, domingos ni feriados. El primer día no se cuenta. Hay instituciones con cierres propios, como a fin de año.', campos: [dt('a', 'Desde', '2027-01-04'), dt('b', 'Hasta', '2027-01-29'), num('k', 'O sumar días hábiles', '', 'días', 'Si lo completás, ignora la segunda fecha.')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a) return error('Elegí la fecha de inicio.'); const h = d => d.getDay() % 6 && !feriados(d.getFullYear()).some(x => +x[0] === +d), k = Math.min(2000, entero(v.k)); if (k) { let d = a, c = 0; while (c < k) { d = mas(d, 1); if (h(d)) c++; } return salida('El plazo vence', fecha(d), [['Días corridos', dias(a, d), 'num']], `Son <strong>${k}</strong> días hábiles.`, { f: 'texto' }); } if (!b || b < a) return error('La segunda fecha tiene que ser posterior.'); if (dias(a, b) > 4000) return error('Elegí un período más corto.'); let c = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) if (h(d)) c++; return salida('Días hábiles', c, [['Días corridos', dias(a, b), 'num']], `Hay <strong>${c}</strong> días hábiles.`, { f: 'num' }); },
    claves: [/dias habiles|plazo/]
  });
  T({
    id: 'iban', cat: 'utiles', prioridad: 14, titulo: 'Validador de cuenta IBAN de Costa Rica', tituloCorto: 'Validar cuenta IBAN', corto: 'Comprobá que esté bien escrita.',
    desc: 'Pegá una cuenta IBAN de Costa Rica y comprobá si los números están bien antes de transferir.',
    fuentes: [{ t: 'Banco Central: cuenta IBAN', url: 'https://www.bccr.fi.cr/' }], ayuda: 'La cuenta empieza con CR y tiene 20 números más. Los dos primeros son de control: detectan un número cambiado. La cuenta no sale de tu dispositivo. Que sea válida no dice de quién es ni si está activa.', campos: [txt('c', 'Cuenta IBAN', 'CR05 0152 0200 1026 2840 66')],
    calcular(v) { const s = String(v.c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!s) return error('Pegá la cuenta.'); if (!/^CR\d{20}$/.test(s)) return error(`Tiene que ser CR y 20 números. La tuya tiene ${s.replace(/\D/g, '').length} números.`); const r = [...s.slice(4) + '1227' + s.slice(2, 4)].reduce((a, d) => (a * 10 + +d) % 97, 0), ok = r === 1; return salida('Resultado', ok ? 'Bien escrita' : 'Hay un error', [['Código de la entidad', s.slice(5, 8), 'texto'], ['En grupos', s.replace(/(.{4})(?=.)/g, '$1 '), 'texto']], ok ? 'Los números de control <strong>coinciden</strong>.' : 'Los números de control no coinciden: revisá la cuenta.', { f: 'texto' }); },
    claves: [/\biban\b|cuenta cliente|sinpe/]
  });
  T({
    id: 'avancemos', cat: 'utiles', prioridad: 13, titulo: 'Beca Avancemos', corto: 'Cuánto recibe tu familia por mes.',
    desc: 'Sumá lo que recibe tu familia de las becas del IMAS para primaria y secundaria.',
    fuentes: [{ t: 'Teletica: hasta dónde alcanza la beca Avancemos', url: 'https://www.teletica.com/multimedia/alcanza-la-beca-avancemos-gastos-estudiantiles-consumen-gran-parte-del-subsidio-mensual_1257510' }], ayuda: 'Montos por mes de 2026: ₡18.000 en primaria (Crecemos), ₡30.000 de sétimo a noveno y ₡40.000 de décimo a duodécimo. Es para familias en pobreza o vulnerabilidad, según el IMAS.', campos: [num('a', 'En primaria', 1, 'estudiantes'), num('b', 'De 7.º a 9.º', 1, 'estudiantes'), num('c', 'De 10.º a 12.º', 0, 'estudiantes')],
    calcular(v) { const a = entero(v.a) * 18000, b = entero(v.b) * 30000, c = entero(v.c) * 40000, t = a + b + c; if (!t) return error('Indicá al menos un estudiante.'); return salida('Por mes', t, [a && ['Primaria', a], b && ['7.º a 9.º', b], c && ['10.º a 12.º', c]], `Tu familia recibiría <strong>${$f(t)}</strong> por mes.`); },
    claves: [/avancemos|crecemos|beca/]
  });
  T({
    id: 'pension-alimentaria', cat: 'utiles', prioridad: 10, titulo: 'Pensión alimentaria', corto: 'Gastos, aguinaldo y reparto entre los dos.',
    desc: 'Repartí los gastos de tus hijos según lo que gana cada uno y mirá el total del año con aguinaldo y entrada a clases.',
    fuentes: [{ t: 'Poder Judicial: pensiones alimentarias', url: 'https://pj.poder-judicial.go.cr/' }], ayuda: 'No hay un porcentaje fijo en la ley: el juzgado mira las necesidades de los hijos y las posibilidades de cada uno. Esta cuenta reparte los gastos según los ingresos, como punto de partida para conversar. En diciembre se paga una cuota extra por aguinaldo.', campos: [din('g', 'Gastos de los hijos por mes', 300000), din('a', 'Ingreso neto de quien pagaría', 700000), din('b', 'Ingreso neto de quien los cuida', 400000), siNo('s', '¿Suma una cuota de entrada a clases?', 'si')],
    calcular(v) { const t = pos(v.a) + pos(v.b); if (!(v.g > 0 && v.a > 0)) return error('Completá gastos e ingreso.'); const p = v.a / t, x = v.g * p, k = v.s === 'si' ? 14 : 13; return salida('Cuota de referencia', x, [['Parte de los gastos', p * 100, 'pct'], ['Pone quien los cuida', v.g - x], ['Parte del ingreso', x / v.a * 100, 'pct'], [`En el año (${k} cuotas)`, x * k]], `Le corresponderían <strong>${$f(x)}</strong> por mes. Es una referencia: lo fija el juzgado o un acuerdo.`); },
    claves: [/pension aliment|manutencion/], desdeTexto: h => ({ g: primero(h) })
  });
})();
