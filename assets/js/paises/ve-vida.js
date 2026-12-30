/* Venezuela: comida, carro, alquiler, servicios, trámites y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, pago, parse, mas, masMeses, dias, fecha, feriados, error, salida, R, din, pct, dt, num, op, siNo, dol, tasa, COR, primero } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), T = d => R(Object.assign({ cat: 'utiles' }, d));
  const G = D.gasolina, GAS = [['i', `En dólares, US$${G.inter.toLocaleString('es-VE', { minimumFractionDigits: G.inter % 1 ? 2 : 0 })} el litro`], ['s', 'Subsidiada'], ['p', `Súper premium, US$${G.super.toLocaleString('es-VE', { minimumFractionDigits: G.super % 1 ? 2 : 0 })} el litro`]], litro = q => q === 's' ? G.sub : q === 'p' ? G.super : G.inter;
  const NOTA_GAS = `La gasolina en divisas cuesta US$${G.inter.toLocaleString('es-VE', { minimumFractionDigits: G.inter % 1 ? 2 : 0 })} por litro y la súper premium de 97 octanos, US$${G.super.toLocaleString('es-VE', { minimumFractionDigits: G.super % 1 ? 2 : 0 })} en las estaciones que la venden. La subsidiada cuesta alrededor de US$${G.sub.toLocaleString('es-VE', { minimumFractionDigits: G.sub % 1 ? 2 : 0 })} por litro y se asigna por el Sistema Patria: ${D.cupoCarro} litros por mes para carros y ${D.cupoMoto} para motos.`;

  H({
    id: 'canasta-alimentaria', prioridad: 1, titulo: 'Canasta alimentaria: cuánto necesita tu familia', tituloCorto: 'Canasta alimentaria', corto: `US$${D.canasta.toLocaleString('es-VE', { minimumFractionDigits: D.canasta % 1 ? 2 : 0 })} por mes, según el Cendas.`,
    desc: 'Mira cuánto cuesta la comida del mes según el tamaño de tu familia y qué parte cubre lo que ganan.',
    fuentes: [F.canasta], ayuda: `El Cendas-FVM calculó la canasta de noviembre de 2026 en US$${D.canasta.toLocaleString('es-VE', { minimumFractionDigits: D.canasta % 1 ? 2 : 0 })}, con 60 productos. Está pensada para una familia de cinco personas. Aquí se reparte por igual entre las personas, así que es una guía: un niño pequeño come menos que un adulto.`,
    campos: [num('k', 'Personas en tu casa', 4, 'personas'), dol('g', 'Entra por mes en tu casa', 500), tasa()],
    calcular(v) { const k = entero(v.k); if (!k) return error('Escribe cuántas personas son.'); const x = D.canasta / 5 * k; return salida('Comida del mes', x, [['En bolívares', $f(x * pos(v.b)), 'texto'], ['Por persona y por día', x / k / 30, 'usd'], v.g > 0 && ['Cubre tu ingreso', v.g / x * 100, 'pct'], [`Ingresos mínimos (US$${D.integral}) que hacen falta`, x / D.integral, 'num']], v.g > 0 ? (v.g >= x ? `Tu ingreso cubre la comida y quedan <strong>${us(v.g - x)}</strong>.` : `Faltan <strong>${us(x - v.g)}</strong> para cubrir la canasta completa.`) : '', { f: 'usd' }); },
    claves: [/canasta|comida|mercado del mes/], desdeTexto: () => ({})
  });

  H({
    id: 'gasolina', prioridad: 2, titulo: 'Cuánto cuesta llenar el tanque', tituloCorto: 'Llenar el tanque', corto: 'Subsidiada, en dólares o súper premium.',
    desc: 'Calcula cuánto cuesta llenar el tanque de tu carro o moto con cada tipo de gasolina.',
    fuentes: [F.gasolina], ayuda: `${NOTA_GAS} PDVSA dijo en diciembre de 2026 que no piensa cambiar los precios. Un carro pequeño lleva 40 a 45 litros; una camioneta, 60 a 80.`,
    campos: [num('l', 'Litros', 45, 'litros'), op('q', 'Gasolina', 'i', GAS), num('r', 'Kilómetros por litro', 10, 'km'), tasa()],
    calcular(v) { const l = pos(v.l); if (!l) return error('Escribe los litros.'); const x = l * litro(v.q); return salida('Pagas', x, [['En bolívares', $f(x * pos(v.b)), 'texto'], ['Alcanza para', l * pos(v.r), 'num', 'km'], ['En dólares, a US$0,50', l * G.inter, 'usd'], ['Subsidiada', l * G.sub, 'usd']], `Llenar ${n(l)} litros cuesta <strong>${us(x)}</strong>.`, { f: 'usd' }); },
    claves: [/gasolina|tanque|combustible/], desdeTexto: h => ({ l: +(h.texto.match(/(\d+)\s*litros?/) || [])[1] || undefined, q: /subsid/.test(h.texto) ? 's' : undefined })
  });

  H({
    id: 'gasto-gasolina', prioridad: 3, titulo: 'Gasto de gasolina por mes', corto: 'Lo que cubre el cupo y lo que pagas en dólares.',
    desc: 'Calcula cuánta gasolina gastas por mes y cuánto pagas si usas primero el cupo subsidiado.',
    fuentes: [F.gasolina], ayuda: `${NOTA_GAS} El cupo no se acumula y depende de la disponibilidad en tu zona.`,
    campos: [num('k', 'Kilómetros por mes', 1200, 'km'), num('r', 'Kilómetros por litro', 10, 'km'), num('c', 'Litros subsidiados que consigues', 60, 'litros', `Hasta ${D.cupoCarro} con carro y ${D.cupoMoto} con moto.`), tasa()],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const l = v.k / v.r, s = Math.min(l, pos(v.c)), x = s * G.sub + (l - s) * G.inter; return salida('Gasto por mes', x, [['Litros', l, 'num', 'litros'], ['En dólares pagas', l - s, 'num', 'litros'], ['Todo a US$0,50 serían', l * G.inter, 'usd'], ['El cupo te ahorra', l * G.inter - x, 'usd'], ['En bolívares', $f(x * pos(v.b)), 'texto']], `Gastas <strong>${us(x)}</strong> por mes en gasolina.`, { f: 'usd' }); },
    claves: [/gasto.*gasolina|cupo.*gasolina/], desdeTexto: () => ({})
  });

  H({
    id: 'costo-viaje', prioridad: 4, titulo: 'Costo de un viaje por carretera con peajes', tituloCorto: 'Viaje por carretera', corto: 'Gasolina y peajes entre todos.',
    desc: 'Calcula cuánto cuesta un viaje en carro con gasolina y peajes, y cuánto pone cada persona.',
    fuentes: [F.gasolina, F.peajes], ayuda: `Cada peaje cuesta ${$f(D.peaje)} para vehículos livianos y ${$f(D.peajeBus)} para autobuses, según la tarifa de noviembre de 2026. Suelen subir varias veces por año. Cuenta los que hay en tu ruta, en cada sentido.`,
    campos: [num('k', 'Kilómetros de ida', 360, 'km'), num('r', 'Kilómetros por litro', 10, 'km'), op('q', 'Gasolina', 'i', GAS), num('c', 'Peajes, ida y vuelta', 8), din('z', 'Precio de cada peaje', D.peaje), num('p', 'Personas', 4), tasa()],
    calcular(v) { if (!(v.k > 0 && v.r > 0 && v.b > 0)) return error('Completa los kilómetros y el rendimiento.'); const g = v.k * 2 / v.r * litro(v.q), z = pos(v.c) * pos(v.z) / v.b, t = g + z, p = entero(v.p) || 1; return salida('Ida y vuelta', t, [['Gasolina', g, 'usd'], ['Peajes', z, 'usd'], ['Litros', v.k * 2 / v.r, 'num', 'litros'], p > 1 && ['Cada persona', t / p, 'usd'], ['En bolívares', $f(t * v.b), 'texto']], `El viaje cuesta <strong>${us(t)}</strong>${p > 1 ? `, ${us(t / p)} por persona` : ''}.`, { f: 'usd' }); },
    claves: [/viaje|peaje/], desdeTexto: h => ({ k: +(h.texto.match(/(\d[\d.]*)\s*(km|kilometro)/) || [])[1]?.replace(/\./g, '') || undefined })
  });

  H({
    id: 'pasaje', prioridad: 5, titulo: 'Gasto en pasaje por mes', tituloCorto: 'Pasaje por mes', corto: `Con el pasaje urbano a Bs. ${D.pasaje}.`,
    desc: 'Calcula cuánto gastas en transporte público por mes y qué parte de tu ingreso se lleva.',
    fuentes: [F.pasaje], ayuda: `El pasaje urbano mínimo es de ${$f(D.pasaje)} desde el 16 de diciembre de 2026. Las rutas largas y las suburbanas cuestan más. El Metro y otros sistemas tienen su propia tarifa. Los pensionados y las personas con discapacidad no pagan el urbano, y los estudiantes pagan una parte.`,
    campos: [din('p', 'Precio del pasaje', D.pasaje), num('v', 'Pasajes por día', 4), num('d', 'Días por mes', 22, 'días'), dol('g', 'Tu ingreso por mes', 240), tasa()],
    calcular(v) { const x = pos(v.p) * pos(v.v) * pos(v.d); if (!(x && v.b > 0)) return error('Completa el precio, los pasajes y los días.'); return salida('Gasto por mes', x, [['Por día', pos(v.p) * v.v], ['En dólares', us(x / v.b), 'texto'], v.g > 0 && ['Parte de tu ingreso', x / v.b / v.g * 100, 'pct']], `Gastas <strong>${$f(x)}</strong> por mes en pasaje.`); },
    claves: [/pasaje|camionetica|autobus|transporte publico/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'bombona-de-gas', prioridad: 6, titulo: 'Bombona de gas: cuánto dura y cuánto gastas', tituloCorto: 'Bombona de gas', corto: 'De 10, 18 o 43 kilos.',
    desc: 'Calcula cuánto te dura una bombona según cuánto cocinas y cuánto gastas por mes.',
    fuentes: [F.gasolina], ayuda: 'Una hornilla mediana gasta cerca de 0,15 kilos de gas por hora. El precio cambia mucho: por el consejo comunal es bajo, y con transporte o por un privado, varias veces más. En Caracas la de 10 kilos con entrega costaba entre 3 y 5 dólares a fines de 2026. Escribe lo que pagas tú.',
    campos: [op('q', 'Tamaño', '10', [['10', '10 kg'], ['18', '18 kg'], ['43', '43 kg']]), dol('p', 'Precio con entrega', 4), num('h', 'Horas de hornilla por día', 2.5, 'horas'), tasa()],
    calcular(v) { const g = pos(v.h) * 0.15; if (!g) return error('Escribe las horas.'); const d = v.q / g, m = 30 / d * pos(v.p); return salida('Te dura cerca de', d, [['Gasto por mes', us(m), 'texto'], ['En bolívares', $f(m * pos(v.b)), 'texto'], ['Bombonas por año', 365 / d, 'num']], `Una bombona de ${v.q} kilos te dura unos <strong>${n(d, 0)} días</strong>.`, { f: 'num', u: 'días' }); },
    claves: [/bombona|gas (domestico|de cocina)|cilindro/], desdeTexto: () => ({})
  });

  H({
    id: 'inversor-baterias', prioridad: 9, titulo: 'Cuánto dura el inversor cuando se va la luz', tituloCorto: 'Duración del inversor', corto: 'Según tus baterías y lo que enciendes.',
    desc: 'Calcula cuántas horas de luz te dan tus baterías o tu estación de energía durante un apagón.',
    fuentes: [], ayuda: 'La energía es voltios por amperios-hora. Las baterías de ácido o gel no conviene gastarlas más de la mitad; las de litio aguantan 80% o más. El inversor pierde cerca de 15%. Una estación portátil dice sus vatios-hora en la caja: divídelos entre 12 y pon ese número en amperios-hora.',
    campos: [num('k', 'Baterías', 2), num('v', 'Voltios de cada una', 12, 'V'), num('a', 'Amperios-hora de cada una', 100, 'Ah'), op('q', 'Tipo', '80', [['50', 'Ácido o gel'], ['80', 'Litio']]), num('w', 'Lo que tienes encendido', 200, 'vatios', 'Router 10, bombillo 9, ventilador 60, nevera 120, televisor 90.')],
    calcular(v) { const e = pos(v.k) * pos(v.v) * pos(v.a) * v.q / 100 * 0.85; if (!(e && v.w > 0)) return error('Completa las baterías y el consumo.'); const h = e / v.w; return salida('Te dura cerca de', h, [['Energía que puedes usar', e / 1000, 'num', 'kWh'], ['Solo con el router y dos bombillos', e / 28, 'num', 'horas'], ['Con el doble de baterías', h * 2, 'num', 'horas']], `Con ${n(v.w)} vatios encendidos tienes cerca de <strong>${n(h, 1)} horas</strong>.`, { f: 'num', u: 'horas' }); },
    claves: [/inversor|bateria|apagon|se va la luz/], desdeTexto: h => ({ w: primero(h) })
  });

  H({
    id: 'planta-electrica', prioridad: 10, titulo: 'Cuánto gasta una planta eléctrica', tituloCorto: 'Planta eléctrica', corto: 'Litros por hora y dólares por mes.',
    desc: 'Calcula cuánto combustible gasta tu planta durante los apagones y cuánto te cuesta cada hora.',
    fuentes: [F.gasolina], ayuda: 'Una planta a gasolina gasta cerca de medio litro por cada kilovatio y hora, y un poco más si trabaja a media carga. No la uses dentro de la casa: el humo mata sin que lo notes. Suma aceite y mantenimiento cada 100 horas.',
    campos: [num('w', 'Lo que tienes encendido', 2, 'kW', 'Un aire de 12.000 BTU, 1,2. Una nevera, 0,15.'), num('c', 'Consumo', 0.5, 'litros por kWh'), dol('p', 'Precio del litro', G.inter), num('h', 'Horas de apagón por día', 4, 'horas'), num('d', 'Días por mes', 20, 'días')],
    calcular(v) { const l = pos(v.w) * pos(v.c), t = l * pos(v.h) * pos(v.d); if (!t) return error('Completa el consumo y las horas.'); return salida('Gasto por mes', t * pos(v.p), [['Cada hora', l * pos(v.p), 'usd'], ['Litros por mes', t, 'num', 'litros'], ['Cada kWh te cuesta', pos(v.c) * pos(v.p), 'usd']], `Gastas <strong>${us(t * pos(v.p))}</strong> por mes en gasolina para la planta.`, { f: 'usd' }); },
    claves: [/planta (electrica|de luz)|generador/], desdeTexto: () => ({})
  });

  H({
    id: 'recibo-de-luz', prioridad: 8, titulo: 'Cuánta luz gasta tu casa', tituloCorto: 'Consumo de luz', corto: 'En kWh y con el precio de tu factura.',
    desc: 'Suma el consumo del aire, la nevera, el calentador y lo demás, y calcula tu factura con tu precio por kWh.',
    fuentes: [], ayuda: 'No publicamos la tarifa de Corpoelec porque no encontramos un cuadro vigente confirmado, y cambia por estado y por consumo. Para sacar tu precio, divide el total de tu última factura entre los kWh que dice. Los consumos son valores típicos: mira la etiqueta de cada aparato.',
    campos: [num('a', 'Aire acondicionado, horas por día', 6, 'horas'), op('q', 'Tamaño del aire', '1.2', [['1.2', '12.000 BTU'], ['1.8', '18.000 BTU'], ['0.6', 'Inverter de 12.000']]), num('c', 'Calentador de agua, horas por día', 1, 'horas'), num('k', 'Neveras', 1), num('o', 'Luces, televisor y otros', 60, 'kWh por mes'), din('p', 'Precio por kWh de tu factura', 0, 'Con 0 te mostramos solo los kWh.')],
    calcular(v) { const a = pos(v.a) * v.q * 30, c = pos(v.c) * 1.5 * 30, k = pos(v.k) * 50, t = a + c + k + pos(v.o); if (!t) return error('Completa al menos un aparato.'); return salida('Consumo del mes', t, [['Aire acondicionado', a, 'num', 'kWh'], ['Calentador', c, 'num', 'kWh'], ['Neveras', k, 'num', 'kWh'], ['Lo demás', pos(v.o), 'num', 'kWh'], v.p > 0 && ['Tu factura sería', t * v.p]], `El aire se lleva el <strong>${n(a / t * 100, 0)}%</strong> del consumo.`, { f: 'num', u: 'kWh', barra: [['Aire', a, COR.a], ['Calentador', c, COR.b], ['Neveras', k, COR.c], ['Lo demás', pos(v.o), COR.d]] }); },
    claves: [/\bluz\b|kwh|corpoelec|aire acondicionado/], desdeTexto: () => ({})
  });

  H({
    id: 'tanque-de-agua', prioridad: 11, titulo: 'Cuánto te dura el tanque de agua', tituloCorto: 'Tanque de agua', corto: 'Para los días sin servicio.',
    desc: 'Calcula cuántos días dura el agua de tu tanque según cuántos son y cuánto gastan, y cada cuánto pedir una cisterna.',
    fuentes: [], ayuda: 'Una persona gasta entre 50 y 100 litros por día si cuida el agua, y más de 150 si no. Una descarga de la poceta son 6 a 10 litros y una ducha de cinco minutos, unos 40.',
    campos: [num('l', 'Capacidad del tanque', 1000, 'litros'), num('k', 'Personas', 4), num('g', 'Gasto de cada una por día', 70, 'litros'), num('d', 'Días que pasan sin agua', 5, 'días'), dol('p', 'Precio de la cisterna', 40), num('c', 'Litros de la cisterna', 10000, 'litros')],
    calcular(v) { const g = pos(v.k) * pos(v.g); if (!(g && v.l > 0)) return error('Completa el tanque y el gasto.'); const d = v.l / g, f = Math.max(0, g * pos(v.d) - v.l); return salida('Te dura', d, [['Gastan por día', g, 'num', 'litros'], ['Tanque que necesitas', g * pos(v.d), 'num', 'litros'], ['Cada uno puede gastar', v.d > 0 ? v.l / v.d / v.k : 0, 'num', 'litros por día'], v.c > 0 && ['Agua de cisterna, por cada 1.000 litros', pos(v.p) / v.c * 1000, 'usd']], f ? `Te faltan <strong>${n(f, 0)} litros</strong> para llegar a ${n(v.d)} días.` : 'El tanque te alcanza.', { f: 'num', u: 'días' }); },
    claves: [/tanque de agua|cisterna|\bagua\b/], desdeTexto: h => ({ l: primero(h) })
  });

  H({
    id: 'alquiler-en-bolivares', prioridad: 7, titulo: 'Alquiler en dólares: cuánto pagar en bolívares', tituloCorto: 'Alquiler en bolívares', corto: 'A la tasa del BCV del día del pago.',
    desc: 'Pasa tu alquiler de dólares a bolívares con la tasa oficial y mira qué pasa si te lo cobran al paralelo.',
    fuentes: [F.alquiler, F.dolar], ayuda: 'La ley de arrendamiento de agosto de 2026 permite fijar el alquiler en divisas. Si está en dólares, puedes pagarlo en bolívares a la tasa del BCV del día del pago. Pide siempre un recibo con la tasa usada.',
    campos: [dol('m', 'Alquiler por mes', 200), tasa(), U.para('Para comparar.'), dol('g', 'Ingreso de tu casa por mes', 600)],
    calcular(v) { if (!(v.m > 0 && v.b > 0)) return error('Completa el alquiler y la tasa.'); const x = v.m * v.b; return salida('Pagas en bolívares', x, [v.p > 0 && ['Si te lo cobran al paralelo', v.m * v.p], v.p > 0 && ['Diferencia', v.m * v.p - x], v.g > 0 && ['Parte de tu ingreso', v.m / v.g * 100, 'pct']], `Con la tasa de ${$f(v.b)} pagas <strong>${$f(x)}</strong>.`); },
    claves: [/alquiler|arriendo/], desdeTexto: h => ({ m: primero(h) })
  });

  H({
    id: 'entrada-alquiler', prioridad: 12, titulo: 'Cuánto dinero necesitas para mudarte', tituloCorto: 'Entrar a un alquiler', corto: 'Depósito, primer mes y mudanza.',
    desc: 'Suma el depósito, el primer mes, la comisión de la inmobiliaria y la mudanza antes de alquilar.',
    fuentes: [F.alquiler], ayuda: 'La ley permite pedir hasta tres meses de depósito, que se devuelven dentro de los 15 días de entregar la vivienda si no hay daños ni deudas. Haz un inventario con fotos el día que entras.',
    campos: [dol('m', 'Alquiler por mes', 200), num('d', 'Meses de depósito', 3, 'meses'), num('a', 'Meses por adelantado', 1, 'meses'), num('c', 'Comisión de la inmobiliaria', 1, 'meses'), dol('o', 'Mudanza y arreglos', 100), tasa()],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el alquiler.'); const d = v.m * pos(v.d), t = d + v.m * (pos(v.a) + pos(v.c)) + pos(v.o); return salida('Necesitas', t, [['Depósito, que te devuelven', d, 'usd'], ['Meses por adelantado', v.m * pos(v.a), 'usd'], ['Comisión', v.m * pos(v.c), 'usd'], ['En bolívares', $f(t * pos(v.b)), 'texto']], [`Para entrar necesitas <strong>${us(t)}</strong>.`, v.d > 3 ? 'Te piden más de los tres meses de depósito que permite la ley.' : ''], { f: 'usd' }); },
    claves: [/mudar|deposito.*alquiler/], desdeTexto: h => ({ m: primero(h) })
  });

  H({
    id: 'aumento-alquiler', prioridad: 13, titulo: 'Aumento de alquiler: cuánto te pueden subir', tituloCorto: 'Aumento de alquiler', corto: 'Solo al renovar, y con tope en bolívares.',
    desc: 'Calcula el alquiler máximo al renovar un contrato en bolívares y cuándo te lo pueden subir.',
    fuentes: [F.alquiler, F.inpc], ayuda: 'Según la ley de agosto de 2026, el precio queda fijo durante todo el contrato. Solo se cambia al renovarlo. Si está en bolívares, el aumento no puede pasar de la inflación (INPC). Si está en dólares, la ley no pone tope: se negocia. Si no se fijó un plazo, el contrato dura un año. A quienes ya vivían alquilados antes del 7 de agosto de 2026 se les aplican las reglas anteriores.',
    campos: [din('m', 'Alquiler de hoy, en bolívares', 60000), dt('a', 'Empezó el contrato', '2026-09-01'), num('k', 'Duración', 12, 'meses'), pct('i', 'Inflación del contrato', 60, 'La acumulada mientras duró. Búscala en la calculadora de inflación.'), din('o', 'Lo que te piden', 110000)],
    calcular(v) { const a = parse(v.a); if (!(v.m > 0 && a && v.k > 0)) return error('Completa el alquiler y las fechas.'); const x = v.m * (1 + pos(v.i) / 100); return salida('Alquiler máximo al renovar', x, [['Te lo pueden subir desde', fecha(masMeses(a, entero(v.k))), 'texto'], ['Aumento', x - v.m], v.o > 0 && ['Lo que te piden sube', (v.o / v.m - 1) * 100, 'pct']], v.o > x ? `Te piden <strong>${$f(v.o - x)}</strong> más que el máximo.` : 'Lo que te piden está dentro del máximo.'); },
    claves: [/aumento.*alquiler|subir.*alquiler/], desdeTexto: h => ({ m: h.montos[0], o: h.montos[1] })
  });

  H({
    id: 'recibo-condominio', prioridad: 14, titulo: 'Recibo de condominio: revisa tu alícuota', tituloCorto: 'Recibo de condominio', corto: 'Tu parte de los gastos del edificio.',
    desc: 'Calcula cuánto te toca del condominio según tu alícuota, con el fondo de reserva y las cuotas especiales.',
    fuentes: [], ayuda: 'La alícuota es el porcentaje de tu apartamento en el edificio y está en el documento de condominio. Se aplica a los gastos comunes del mes. El fondo de reserva suele ser 10%. Las cuotas especiales, como una bomba o el ascensor, se aprueban en asamblea.',
    campos: [dol('g', 'Gastos comunes del mes', 1800), pct('a', 'Tu alícuota', 1.85), pct('r', 'Fondo de reserva', 10), dol('e', 'Cuota especial del edificio', 0), num('m', 'Recibos atrasados', 0), tasa()],
    calcular(v) { if (!(v.g > 0 && v.a > 0)) return error('Completa los gastos y tu alícuota.'); const b = v.g * v.a / 100, r = b * pos(v.r) / 100, e = pos(v.e) * v.a / 100, t = b + r + e; return salida('Tu recibo', t, [['Gastos comunes', b, 'usd'], ['Fondo de reserva', r, 'usd'], e && ['Cuota especial', e, 'usd'], ['En bolívares', $f(t * pos(v.b)), 'texto'], v.m > 0 && ['Con los atrasados debes', t * (1 + entero(v.m)), 'usd']], `Te toca pagar <strong>${us(t)}</strong>.`, { f: 'usd' }); },
    claves: [/condominio|alicuota/], desdeTexto: h => ({ g: primero(h) })
  });

  H({
    id: 'alquilar-o-comprar', prioridad: 15, titulo: 'Alquilar o comprar vivienda', corto: 'Casi siempre se compra de contado.',
    desc: 'Compara seguir alquilando con comprar una casa con tus ahorros o con un plan de pagos.',
    fuentes: [], ayuda: 'Casi no hay créditos para vivienda, así que la mayoría compra de contado o con un plan de pagos del vendedor. La cuenta mira cuántos años de alquiler equivalen al precio. Hasta unos 15 años suele convenir comprar; con más de 20, alquilar. Antes de pagar, pide a un abogado que revise el documento en el registro.',
    campos: [dol('p', 'Precio de la vivienda', 25000), pct('g', 'Gastos de registro, abogado y arreglos', 6), dol('c', 'Condominio y arreglos por mes, si compras', 40), dol('a', 'Alquiler de una parecida', 200), num('y', 'Años que piensas quedarte', 10, 'años'), pct('v', 'Cambia el precio de la vivienda por año', 0)],
    calcular(v) { if (!(v.p > 0 && v.a > 0 && v.y > 0)) return error('Completa el precio, el alquiler y los años.'); const t = v.p * (1 + pos(v.g) / 100), q = v.a * 12 * v.y, x = t + pos(v.c) * 12 * v.y - v.p * Math.pow(1 + (v.v || 0) / 100, v.y), k = v.p / (v.a * 12); return salida(x < q ? 'Comprar te sale mejor por' : 'Alquilar te sale mejor por', Math.abs(q - x), [['Gastas alquilando', q, 'usd'], ['Gastas comprando, descontando lo que vale la casa', x, 'usd'], ['El precio equivale a', k, 'num', 'años de alquiler'], ['Necesitas para comprar', t, 'usd']], `La casa vale <strong>${n(k, 1)} años</strong> de alquiler.`, { f: 'usd' }); },
    claves: [/alquilar o comprar|comprar (casa|apartamento|vivienda)/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });

  H({
    id: 'costo-carro', prioridad: 16, titulo: 'Cuánto cuesta tener un carro por mes', tituloCorto: 'Costo de tu carro', corto: 'Gasolina, aceite, cauchos y seguro.',
    desc: 'Suma gasolina, aceite, cauchos, repuestos, seguro y estacionamiento para saber cuánto te cuesta el carro.',
    fuentes: [F.gasolina], ayuda: 'Reparte entre los meses los gastos que pagas de vez en cuando. Un cambio de aceite cada 5.000 kilómetros y cauchos cada 40.000 son una guía. El seguro de responsabilidad civil es obligatorio.',
    campos: [num('k', 'Kilómetros por mes', 1000, 'km'), num('r', 'Kilómetros por litro', 10, 'km'), dol('p', 'Precio del litro', G.inter), dol('a', 'Cambio de aceite, cada 5.000 km', 45), dol('c', 'Juego de cauchos, cada 40.000 km', 280), dol('m', 'Repuestos y taller por año', 400), dol('s', 'Seguro por año', 60), dol('e', 'Estacionamiento y lavado por mes', 20)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const g = v.k / v.r * pos(v.p), a = v.k / 5000 * pos(v.a) + v.k / 40000 * pos(v.c), m = pos(v.m) / 12, o = pos(v.s) / 12 + pos(v.e), t = g + a + m + o; return salida('Por mes', t, [['Gasolina', g, 'usd'], ['Aceite y cauchos', a, 'usd'], ['Repuestos y taller', m, 'usd'], ['Seguro y estacionamiento', o, 'usd'], ['Cada kilómetro', t / v.k, 'usd']], `Tu carro cuesta <strong>${us(t)}</strong> por mes.`, { f: 'usd', barra: [['Gasolina', g, COR.a], ['Aceite y cauchos', a, COR.b], ['Taller', m, COR.c], ['Otros', o, COR.d]] }); },
    claves: [/(cuesta|mantener).*(carro|moto)|cauchos/], desdeTexto: () => ({})
  });

  H({
    id: 'comparar-precios', prioridad: 17, titulo: 'Qué paquete rinde más', corto: 'Precio por kilo o por litro, en dos monedas.',
    desc: 'Compara dos productos de distinto tamaño aunque uno esté en dólares y el otro en bolívares.',
    fuentes: [], ayuda: 'Lleva los dos precios a dólares y los divide entre el contenido. Escribe los dos tamaños en la misma unidad: gramos con gramos o mililitros con mililitros.',
    campos: [dol('p', 'Producto A: precio', 2.5), num('a', 'Producto A: contenido', 900, 'g o ml'), din('q', 'Producto B: precio en bolívares', 1300), num('c', 'Producto B: contenido', 500, 'g o ml'), tasa('La que usa el comercio.')],
    calcular(v) { if (!(v.p > 0 && v.a > 0 && v.q > 0 && v.c > 0 && v.b > 0)) return error('Completa los precios y los contenidos.'); const a = v.p / v.a * 1000, b = v.q / v.b / v.c * 1000, m = Math.max(a, b); return salida('Rinde más', a <= b ? 'El producto A' : 'El producto B', [['A, por kilo o litro', us(a), 'texto'], ['B, por kilo o litro', us(b), 'texto'], ['Ahorras', Math.abs(a - b) / m * 100, 'pct']], `El ${a <= b ? 'A' : 'B'} sale <strong>${n(Math.abs(a - b) / m * 100, 0)}%</strong> más barato por la misma cantidad.`, { f: 'texto' }); },
    claves: [/rinde mas|cual es mas barato|precio por (kilo|litro)/], desdeTexto: () => ({})
  });

  T({
    id: 'pasaporte', prioridad: 1, titulo: 'Costo del pasaporte venezolano para la familia', tituloCorto: 'Pasaporte', corto: 'Ordinario o habilitado, por edades.',
    desc: 'Calcula cuánto cuesta sacar el pasaporte para adultos y niños, en dólares y en bolívares.',
    fuentes: [F.pasaporte], ayuda: 'El ordinario cuesta 216 dólares para adultos, 162 de 3 a 17 años y 108 hasta los 2 años. El habilitado, que se entrega en 48 horas en Caracas, cuesta 350, 310 y 290. Se paga en bolívares a la tasa del BCV del día. En los consulados el precio es otro.',
    campos: [num('a', 'Adultos', 2), num('m', 'De 3 a 17 años', 1), num('k', 'Hasta 2 años', 0), op('q', 'Tipo', '0', [['0', 'Ordinario'], ['1', 'Habilitado, en 48 horas']]), tasa()],
    calcular(v) { const P = D.pasaporte, x = entero(v.a) * P.adulto[v.q] + entero(v.m) * P.menor[v.q] + entero(v.k) * P.bebe[v.q]; if (!x) return error('Escribe para cuántas personas es.'); return salida('Cuesta', x, [['En bolívares', $f(x * pos(v.b)), 'texto'], [`Ingresos mínimos (US$${D.integral})`, x / D.integral, 'num'], ['Con el otro tipo', entero(v.a) * P.adulto[1 - v.q] + entero(v.m) * P.menor[1 - v.q] + entero(v.k) * P.bebe[1 - v.q], 'usd']], `Son <strong>${us(x)}</strong>, o ${$f(x * pos(v.b))}.`, { f: 'usd' }); },
    claves: [/pasaporte|saime/], desdeTexto: () => ({})
  });

  /* Lunes bancarios y demás feriados de los bancos en 2027 (SUDEBAN) */
  const BANCO = ['01-01', '01-11', '01-18', '02-08', '02-09', '03-19', '03-25', '03-26', '04-19', '05-10', '05-31', '06-24', '06-28', '07-05', '10-12', '10-25', '11-01', '11-22', '12-13', '12-24', '12-31'];
  T({
    id: 'feriados', prioridad: 2, titulo: 'Feriados en Venezuela', corto: 'Los nacionales y los de los bancos.',
    desc: 'Mira cuánto falta para el próximo feriado y la lista completa del año.',
    fuentes: [F.feriados, F.lottt], ayuda: 'Los feriados nacionales son iguales para todos. Los bancos cierran además algunos lunes que fija la Sudeban. Carnaval y Semana Santa cambian de fecha cada año. Los estados y municipios pueden agregar los suyos.',
    campos: [num('y', 'Año', 2027), dt('d', 'Contar desde', '2026-12-30')],
    calcular(v) { const y = entero(v.y), d = parse(v.d); if (y < 2000 || y > 2100 || !d) return error('Escribe un año entre 2000 y 2100.'); const l = feriados(y), p = l.find(x => x[0] >= d) || l[l.length - 1], dia = x => x.toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long' }); return salida('Próximo feriado', p[1], [['Cae', dia(p[0]), 'texto'], ['Faltan', Math.max(0, dias(d, p[0])), 'num', 'días'], ['Feriados de lunes a viernes en el año', l.filter(x => x[0].getDay() % 6).length, 'num']], '', { f: 'texto', html: `<div class="tabla-ancha"><table><thead><tr><th scope="col">Día</th><th scope="col">Feriado</th></tr></thead><tbody>${l.map(x => `<tr><th scope="row">${dia(x[0])}</th><td>${x[1]}</td></tr>`).join('')}</tbody></table></div>${y === 2027 ? `<p class="aviso">En 2027 los bancos cierran: ${BANCO.map(x => fecha(parse('2027-' + x)).replace(' de 2027', '')).join(', ')}.</p>` : ''}` }); },
    claves: [/feriado|carnaval|semana santa|lunes bancario/], desdeTexto: h => ({ y: h.montos.find(x => x > 2000 && x < 2100) })
  });

  T({
    id: 'dias-habiles', prioridad: 3, titulo: 'Días hábiles entre dos fechas', tituloCorto: 'Días hábiles', corto: 'Sin fines de semana ni feriados.',
    desc: 'Cuenta los días hábiles entre dos fechas, para un reclamo, un pago del banco o un trámite.',
    fuentes: [F.feriados], ayuda: 'Cuenta de lunes a viernes, incluye las dos fechas y quita los feriados nacionales. Con la opción de bancos quita también los días de la Sudeban en 2027. Tribunales y ministerios pueden tener otros días sin despacho.',
    campos: [dt('a', 'Desde', '2027-01-04'), dt('z', 'Hasta', '2027-02-26'), siNo('q', '¿Son días bancarios?')],
    calcular(v) { const a = parse(v.a), z = parse(v.z); if (!(a && z && z >= a) || dias(a, z) > 3700) return error('Revisa las fechas.'); let k = 0, f = 0; const S = new Set(); for (let y = a.getFullYear(); y <= z.getFullYear(); y++) { if (v.q !== 'si' || y !== 2027) feriados(y).forEach(x => S.add(+x[0])); else BANCO.forEach(x => S.add(+parse('2027-' + x))); if (v.q === 'si' && y === 2027) feriados(y).forEach(x => S.add(+x[0])); } for (let d = a; d <= z; d = mas(d, 1)) if (d.getDay() % 6) S.has(+d) ? f++ : k++; return salida('Días hábiles', k, [['Días en total', dias(a, z) + 1, 'num'], ['Feriados de lunes a viernes', f, 'num']], `Hay <strong>${k} días hábiles</strong>.`, { f: 'num' }); },
    claves: [/dias habiles|dias laborables/], desdeTexto: () => ({})
  });
})();
