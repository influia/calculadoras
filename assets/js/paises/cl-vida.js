/* Chile: auto, familia, estudios y trámites. Cifras en cl.js. */
(function () {
  'use strict';
  const C = window.Calc;
  const { $f, n, D, F, entero, pos, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, m0 } = C.paises.cl.util;
  const V = d => R(Object.assign({ cat: 'utiles', prioridad: 5 }, d));
  const UTM = D.utm;
  const REG = [['', 'Todo el país'], ['arica-y-parinacota', 'Arica y Parinacota (feriado del 7 de junio)'], ['nuble', 'Chillán y Chillán Viejo (feriado del 20 de agosto)']];
  const S = {
    transito: { t: 'Ley de Tránsito 18.290', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469' },
    feriados: { t: 'La Tercera: feriados de 2027 en Chile', url: 'https://www.latercera.com/servicios/noticia/feriados-2027-en-chile-que-dias-pedir-libres-para-extender-los-fines-de-semana-largos/' },
    alimentos: { t: 'Ley 14.908 sobre pago de pensiones alimenticias', url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986' },
    combustible: { t: 'La Tercera: precios de bencinas y diésel desde el 24 de diciembre de 2026', url: 'https://www.latercera.com/pulso/noticia/el-valor-de-las-bencinas-y-diesel-a-partir-de-este-jueves-24-de-dicimebre-de-2026/' },
    paes: { t: 'DEMRE: acceso a la educación superior', url: 'https://demre.cl/' },
    registro: { t: 'ChileAtiende: transferencia de vehículos', url: 'https://www.chileatiende.gob.cl/fichas/4204' }
  };
  const dv = c => { let s = 0, m = 2; for (const d of String(c).split('').reverse()) { s += d * m; m = m === 7 ? 2 : m + 1; } const r = 11 - s % 11; return r === 11 ? '0' : r === 10 ? 'K' : String(r); };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  V({ id: 'rut-digito-verificador', prioridad: 2, titulo: 'Dígito verificador del RUT', corto: 'Calcula o revisa', desc: 'Calcula el dígito verificador y revisa si un RUT está bien escrito.', fuentes: [{ t: 'SII: cálculo del dígito verificador (módulo 11)', url: 'https://www.sii.cl/' }],
    ayuda: ['El dígito se obtiene con el método del módulo 11. Sirve para detectar errores de escritura: no confirma que la persona exista ni quién es.', 'Lo que escribes no se envía a ningún lado.'],
    campos: [txt('rut', 'RUT o RUN', '12.345.678', 'Con o sin dígito verificador.')],
    calcular(v) { const s = String(v.rut || '').toUpperCase().replace(/[.\s]/g, ''), m = /^(\d{1,8})(?:-([\dK]))?$/.exec(s) || /^(\d{7,8})([\dK])$/.exec(s); if (!m) return error('Escribe el número así: 12.345.678 o 12.345.678-5.'); const d = dv(m[1]), f = (+m[1]).toLocaleString('es-CL') + '-' + d; return salida(m[2] ? (m[2] === d ? 'RUT bien escrito' : 'El dígito no corresponde') : 'RUT completo', f, [['Dígito verificador', d]], m[2] && m[2] !== d ? `Escribiste ${m[2]}, pero para ese número corresponde <strong>${d}</strong>. Revisa si hay un error al copiarlo.` : `El dígito verificador es <strong>${d}</strong>.`, { f: 'texto' }); },
    claves: [/\brut\b|\brun\b/, /d[ií]gito verificador/] });

  V({ id: 'feriados', prioridad: 2, titulo: 'Feriados de Chile', corto: 'Calendario y fines de semana largos', desc: 'Todos los feriados del año, el próximo y los fines de semana largos.', fuentes: [S.feriados],
    ayuda: ['Los marcados como irrenunciables obligan a cerrar al comercio: 1 de enero, 1 de mayo, 18 y 19 de septiembre y 25 de diciembre.', 'San Pedro y San Pablo y el Encuentro de Dos Mundos se corren al lunes. No incluye feriados por elecciones ni los que se creen por ley durante el año.'],
    campos: [num('ano', 'Año', 2027, ''), op('reg', 'Feriado regional', '', REG)],
    calcular(v) { const y = entero(v.ano); if (y < 2023 || y > 2050) return error('Escribe un año entre 2023 y 2050.'); const L = feriados(y, v.reg), h = new Date(), hoy = new Date(h.getFullYear(), h.getMonth(), h.getDate()), px = L.find(f => f[0] >= hoy) || L[0], lar = L.filter(f => [1, 5].includes(f[0].getDay())).length, hab = L.filter(f => f[0].getDay() % 6).length;
      return salida('Feriados que caen de lunes a viernes', hab, [['Total del año', L.length, 'num', 'feriados'], ['En lunes o viernes', lar, 'num', 'feriados'], ['El próximo', `${px[1]}, ${DIAS[px[0].getDay()]} ${fecha(px[0])}`]], '', { f: 'num', u: 'días', html: `<div class="tabla-x"><table class="tabla"><thead><tr><th>Fecha</th><th>Feriado</th></tr></thead><tbody>${L.map(([d, t, i]) => `<tr><td>${DIAS[d.getDay()]} ${d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })}</td><td>${t}${i ? ' <strong>(irrenunciable)</strong>' : ''}</td></tr>`).join('')}</tbody></table></div>` }); },
    claves: [/feriado/, /fin de semana largo/] });

  V({ id: 'dias-habiles', prioridad: 3, titulo: 'Días hábiles', corto: 'Contar o sumar plazos', desc: 'Cuenta días hábiles entre dos fechas o suma un plazo.', fuentes: [S.feriados],
    ayuda: ['En los trámites administrativos y las vacaciones el sábado no es hábil. En los plazos judiciales civiles sí lo es: elige según tu caso.'],
    campos: [op('modo', 'Qué quieres hacer', 'sumar', [['sumar', 'Sumar días hábiles a una fecha'], ['contar', 'Contar entre dos fechas']]), dt('desde', 'Desde', '2027-01-04'), num('n', 'Días hábiles a sumar', 10, 'días'), dt('hasta', 'Hasta (para contar)', '2027-01-29'), op('sab', 'El sábado', 'no', [['no', 'No es hábil'], ['si', 'Es hábil']]), op('reg', 'Feriado regional', '', REG)],
    calcular(v) { const a = parse(v.desde); if (!a) return error('Elige la fecha de inicio.'); const cache = {}, fer = d => (cache[d.getFullYear()] = cache[d.getFullYear()] || new Set(feriados(d.getFullYear(), v.reg).map(f => f[0].toDateString()))).has(d.toDateString()), hab = d => d.getDay() !== 0 && (d.getDay() !== 6 || v.sab === 'si') && !fer(d);
      if (v.modo === 'sumar') { const k = entero(v.n); if (k > 2000) return error('Escribe un plazo de hasta 2.000 días.'); let d = a, c = 0; while (c < k) { d = mas(d, 1); if (hab(d)) c++; } return salida('El plazo vence el', fecha(d), [['Día de la semana', DIAS[d.getDay()]], ['Días corridos', dias(a, d), 'num', 'días']], 'Se empieza a contar desde el día siguiente a la fecha de inicio.'); }
      const b = parse(v.hasta); if (!b || b < a) return error('La fecha final tiene que ser posterior a la de inicio.'); if (dias(a, b) > 4000) return error('Elige fechas con menos de 11 años de diferencia.'); let c = 0; for (let d = a; d <= b; d = mas(d, 1)) if (hab(d)) c++; return salida('Días hábiles', c, [['Días corridos', dias(a, b) + 1, 'num', 'días']], 'Se cuentan las dos fechas.', { f: 'num', u: 'días' }); },
    claves: [/d[ií]as h[aá]biles/, /plazo/] });

  const MULTA = { gravisima: ['Gravísima', 1.5, 3], grave: ['Grave', 1, 1.5], menos: ['Menos grave', 0.5, 1], leve: ['Leve', 0.2, 0.5], tag: ['Circular sin TAG', 1, 1] };
  V({ id: 'multas-transito', prioridad: 2, titulo: 'Multas de tránsito', corto: 'En UTM y en pesos', desc: 'Cuánto cuesta una multa según su gravedad.', fuentes: [S.transito, { t: 'Autofact: multas de tránsito en 2026', url: 'https://www.autofact.cl/blog/comprar-auto/multas/multas-de-transito' }, F.utm],
    ayuda: ['Gravísimas: pasar con luz roja, exceder la velocidad en más de 20 km/h, usar el celular al manejar. Graves: conducir sin cinturón, no respetar un paso de peatones, exceso de 11 a 20 km/h.', 'Si pagas dentro de los 5 días, las que no son gravísimas tienen 25% de descuento, y las de circular sin TAG, 30%.', `Usa la UTM de ${D.utmMes}: ${$f(UTM)}.`],
    campos: [op('tipo', 'Tipo de infracción', 'grave', Object.entries(MULTA).map(([k, x]) => [k, x[0]])), siNo('pronto', '¿Pagarás dentro de los 5 días?', 'si')],
    calcular(v) { const [t, a, b] = MULTA[v.tipo], d = v.pronto === 'si' && v.tipo !== 'gravisima' ? (v.tipo === 'tag' ? 0.7 : 0.75) : 1; return salida(a === b ? 'Multa' : 'Multa máxima', b * UTM * d, [a !== b && ['Multa mínima', a * UTM * d], ['En UTM', a === b ? n(a) : `De ${n(a, 1)} a ${n(b, 1)}`], d < 1 && ['Sin el descuento', b * UTM]], `${t}: ${d < 1 ? `con el ${v.tipo === 'tag' ? 30 : 25}% de descuento por pronto pago.` : 'el juez fija el monto dentro de ese rango.'} Las multas impagas impiden renovar el permiso de circulación.`); },
    claves: [/multa.*(tr[aá]nsito|auto|velocidad|tag)/, /luz roja/, /infracci[oó]n/] });

  V({ id: 'costo-auto', prioridad: 3, titulo: 'Cuánto cuesta tener auto', corto: 'Todos los gastos del año', desc: 'Suma bencina, permiso, seguro, peajes y mantención al mes.', fuentes: [S.combustible],
    ayuda: [`Los precios de referencia de la Región Metropolitana a fines de diciembre de 2026 eran: 93 a ${$f(D.bencina[93])}, 95 a ${$f(D.bencina[95])}, 97 a ${$f(D.bencina[97])} y diésel a ${$f(D.bencina.diesel)}. En regiones extremas suelen ser distintos.`],
    campos: [num('km', 'Kilómetros al mes', 1000, 'km'), num('rend', 'Rendimiento', 12, 'km por litro'), din('benc', 'Precio del litro', D.bencina[93]), din('per', 'Permiso, SOAP y revisión al año', 220000), din('seg', 'Seguro al mes', 45000), din('man', 'Mantención y neumáticos al año', 450000), din('tag', 'TAG, peajes y estacionamiento al mes', 60000), din('val', 'Pérdida de valor al año', 900000)],
    calcular(v) { if (!(v.rend > 0)) return error('Escribe el rendimiento de tu auto.'); const b = v.km / v.rend * v.benc, f = pos(v.per) / 12 + pos(v.seg), o = pos(v.man) / 12 + pos(v.tag), d = pos(v.val) / 12, t = b + f + o + d; return salida('Costo al mes', t, [['Bencina', b], ['Permiso, revisión y seguros', f], ['Mantención, TAG y estacionamiento', o], ['Pérdida de valor', d], ['Costo por kilómetro', t / (v.km || 1)], ['Al año', t * 12]], `Cada kilómetro te cuesta ${$f(t / (v.km || 1))}. Compáralo con lo que gastarías en transporte público o aplicaciones.`, { barra: [['Bencina', b, COR.b], ['Permiso y seguros', f, COR.a], ['Mantención y TAG', o, COR.c], ['Pérdida de valor', d, COR.d]] }); },
    claves: [/costo.*auto/, /mantener.*auto/, /bencina/] });

  V({ id: 'transferencia-auto', prioridad: 3, titulo: 'Transferencia de un auto', corto: 'Impuesto y trámite', desc: 'Cuánto cuesta poner un auto usado a tu nombre.', fuentes: [S.registro],
    ayuda: ['El impuesto es de 1,5% sobre el precio de venta o la tasación fiscal, el que sea mayor. A eso se suma la inscripción en el Registro Civil.', 'Antes de comprar pide el certificado de anotaciones vigentes y revisa que no tenga multas ni prendas.'],
    campos: [din('precio', 'Precio de venta', 7000000), din('tas', 'Tasación fiscal', 6500000), siNo('oficial', '¿Haces la declaración ante el oficial civil?', 'si')],
    calcular(v) { const b = Math.max(v.precio, v.tas), i = b * 0.015, g = 39240 + (v.oficial === 'si' ? 9610 : 0); return salida('Costo de la transferencia', i + g, [['Impuesto (1,5%)', i], ['Registro Civil', g]], `El impuesto se calcula sobre ${$f(b)}. En una notaría cambia el costo del trámite: pregunta antes.`); },
    claves: [/transferencia.*(auto|veh[ií]culo)/, /comprar.*auto usado/], desdeTexto: h => m0(h) && { precio: m0(h) } });

  V({ id: 'gasto-bencina', prioridad: 5, titulo: 'Gasto en bencina', corto: 'Por viaje y por mes', desc: 'Cuánto gastas en combustible en un viaje.', fuentes: [S.combustible],
    ayuda: ['Los precios de referencia son de la Región Metropolitana a fines de diciembre de 2026 y cambian cada semana. Escribe el de tu bencinera.'],
    campos: [num('km', 'Kilómetros del viaje, ida', 115, 'km'), siNo('vuelta', '¿Ida y vuelta?', 'si'), num('rend', 'Rendimiento', 13, 'km por litro'), op('tipo', 'Combustible', '93', [['93', 'Bencina 93'], ['95', 'Bencina 95'], ['97', 'Bencina 97'], ['diesel', 'Diésel']]), din('precio', 'Precio del litro', 0, 'Déjalo en 0 para usar el de referencia.'), din('peaje', 'Peajes en total', 6000), num('per', 'Personas que comparten', 1, 'personas')],
    calcular(v) { if (!(v.rend > 0)) return error('Escribe el rendimiento de tu auto.'); const p = v.precio > 0 ? v.precio : D.bencina[v.tipo], k = v.km * (v.vuelta === 'si' ? 2 : 1), l = k / v.rend, t = l * p + pos(v.peaje); return salida('Costo del viaje', t, [['Bencina', l * p], ['Litros', l, 'num', 'litros'], ['Precio usado por litro', p], ['Por persona', t / Math.max(1, entero(v.per))]], `Son ${n(k)} km con ${n(l, 1)} litros.`); },
    claves: [/gasto.*bencina/, /combustible/, /viaje/] });

  V({ id: 'cuenta-luz', prioridad: 4, titulo: 'Consumo de luz de un aparato', corto: 'En pesos al mes', desc: 'Cuánto suma a tu cuenta una estufa, un aire o cualquier aparato.', fuentes: [{ t: 'CNE: tarifas eléctricas', url: 'https://www.cne.cl/' }],
    ayuda: [`El valor por defecto, ${$f(D.kwh)} por kWh, es una referencia de Santiago. Según la comuna y la distribuidora va de unos $200 a $300. El tuyo está en la boleta.`],
    campos: [num('w', 'Potencia del aparato', 1500, 'watts', 'Aparece en la etiqueta.'), num('h', 'Horas de uso al día', 3, 'horas'), num('d', 'Días al mes', 30, 'días'), din('kwh', 'Precio del kWh', D.kwh)],
    calcular(v) { const k = v.w / 1000 * pos(v.h) * pos(v.d); return salida('Suma a tu cuenta', k * v.kwh, [['Consumo', k, 'num', 'kWh'], ['Por hora de uso', v.w / 1000 * v.kwh], ['Al año', k * v.kwh * 12]], `Usarlo una hora cuesta ${$f(v.w / 1000 * v.kwh)}.`); },
    claves: [/\bluz\b(?! roja)/, /kwh/, /estufa|calefactor|aire acondicionado/] });

  V({ id: 'pension-alimentos', prioridad: 2, titulo: 'Pensión de alimentos', corto: 'Mínimo y máximo legal', desc: 'El mínimo que se puede fijar por ley y el tope según el ingreso.', fuentes: [S.alimentos, F.imm],
    ayuda: ['El mínimo legal es 40% del ingreso mínimo por un hijo, o 30% por cada uno si son dos o más. No puede superar 50% de las rentas de quien paga, salvo casos especiales.', 'El juez fija el monto según las necesidades del niño y la capacidad de los dos padres. Se expresa en UTM.', 'Hay mediación gratuita antes del juicio.'],
    campos: [num('hijos', 'Hijos', 1, 'hijos'), din('ing', 'Ingreso líquido de quien paga', 900000), din('gas', 'Gastos de los hijos al mes', 500000), din('otro', 'Ingreso líquido del otro padre o madre', 700000)],
    calcular(v) { const h = Math.max(1, entero(v.hijos)), mi = D.imm * (h === 1 ? 0.4 : 0.3 * h), ma = v.ing * 0.5, par = v.gas * v.ing / ((v.ing + pos(v.otro)) || 1), r = Math.min(ma, Math.max(mi, par)); return salida('Referencia al mes', r, [['Mínimo legal', mi], ['Tope (50% de sus ingresos)', ma], ['Su parte de los gastos, según ingresos', par], ['En UTM', r / UTM, 'num', 'UTM']], mi > ma ? 'El mínimo legal supera la mitad de sus ingresos: el juez puede fijar un monto menor.' : `Reparte los gastos según lo que gana cada uno: a quien paga le toca el ${n(v.ing / ((v.ing + pos(v.otro)) || 1) * 100, 0)}%.`); },
    claves: [/pensi[oó]n (de alimentos|alimenticia)/, /alimentos/], desdeTexto: h => Object.assign({}, h.hijos ? { hijos: h.hijos } : {}, m0(h) ? { ing: m0(h) } : {}) });

  V({ id: 'subsidio-familiar', prioridad: 4, titulo: 'Subsidio Único Familiar', corto: 'SUF y Aporte de marzo', desc: 'Cuánto recibes por tus hijos si no tienes un trabajo formal.', fuentes: [F.imm, { t: 'ChileAtiende: Subsidio Familiar', url: 'https://www.chileatiende.gob.cl/fichas/33112/1/pdf' }],
    ayuda: ['El SUF es para familias del 60% más vulnerable del Registro Social de Hogares sin previsión. Se paga el doble por personas con discapacidad.', `El Aporte Familiar Permanente se paga una vez al año, desde febrero o marzo. En 2026 fue de ${$f(D.marzo)} por carga o familia: el monto de 2027 todavía no se conoce.`],
    campos: [num('hijos', 'Hijos o cargas', 2, 'personas'), num('disc', 'De ellos, con discapacidad', 0, 'personas'), siNo('madre', '¿La madre también recibe el SUF?', 'si')],
    calcular(v) { const h = entero(v.hijos), d = Math.min(h, entero(v.disc)), c = h + d + (v.madre === 'si' && h ? 1 : 0), m = c * D.suf; return salida('SUF al mes', m, [['Por cada causante', D.suf], ['En el año', m * 12], ['Aporte Familiar Permanente (valor 2026)', D.marzo * h]], 'Se pide en la municipalidad y dura 3 años. Mira la fecha de término para renovarlo a tiempo.'); },
    claves: [/\bsuf\b/, /subsidio (único )?familiar/, /aporte familiar|bono marzo/] });

  V({ id: 'bono-por-hijo', prioridad: 5, titulo: 'Bono por hijo', corto: 'Para tu pensión', desc: 'Cuánto suma a tu pensión el bono por cada hijo.', fuentes: [{ t: 'ChileAtiende: Bono por hijo', url: 'https://www.chileatiende.gob.cl/fichas/5194-bono-por-hijo' }, F.imm],
    ayuda: ['El Estado aporta 10% de 18 sueldos mínimos por cada hijo nacido vivo o adoptado, más la rentabilidad hasta que cumples 65. Se paga junto con la pensión desde esa edad.', 'Usamos el sueldo mínimo de hoy para expresar todo en pesos actuales. El monto oficial usa el mínimo del mes de nacimiento, o el de julio de 2009 si nació antes.'],
    campos: [num('hijos', 'Hijos', 2, 'hijos'), num('edad', 'Tu edad cuando nacieron, en promedio', 28, 'años'), pct('rent', 'Rentabilidad real anual', 3)],
    calcular(v) { const b = 1.8 * D.imm, f = b * Math.pow(1 + v.rent / 100, Math.max(0, 65 - v.edad)), h = entero(v.hijos); return salida('Se suman a tu fondo', f * h, [['Aporte por hijo', b], ['Por hijo, a los 65', f], ['Pensión extra al mes, aprox.', f * h / (12 * 16)]], 'No hay que tener cotizaciones para recibirlo, pero sí 20 años de residencia y 65 años cumplidos.'); },
    claves: [/bono por hijo/] });

  V({ id: 'bonos-pensionados', prioridad: 4, titulo: 'Aguinaldos y bonos para pensionados', corto: 'Navidad, Fiestas Patrias e invierno', desc: 'Los montos de los bonos del Estado para pensionados.', fuentes: [F.prev],
    ayuda: ['Son los montos pagados en 2026. Se reajustan cada año en la ley de presupuesto y se pagan solos junto con la pensión.', 'El Bono de Invierno exige 65 años y una pensión de hasta el valor de la pensión mínima.'],
    campos: [num('cargas', 'Cargas familiares', 1, 'cargas'), siNo('inv', '¿Recibes el Bono de Invierno?', 'si'), siNo('bodas', '¿Cumples 50 años de matrimonio?')],
    calcular(v) { const c = entero(v.cargas), n1 = 29055 + 16415 * c, f = 25280 + 12969 * c, i = v.inv === 'si' ? D.invierno : 0, b = v.bodas === 'si' ? D.bodas : 0; return salida('Total en el año', n1 + f + i + b, [['Aguinaldo de Navidad', n1], ['Aguinaldo de Fiestas Patrias', f], i && ['Bono de Invierno', i], b && ['Bono Bodas de Oro (por pareja)', b]], b ? 'Las Bodas de Oro se piden dentro del año siguiente al aniversario, en ChileAtiende.' : 'Los aguinaldos no se piden: llegan con la pensión.'); },
    claves: [/aguinaldo.*pension/, /bono (de )?invierno/, /bodas de oro/] });

  V({ id: 'puntaje-paes', prioridad: 3, titulo: 'Puntaje ponderado PAES', corto: 'Para tu carrera', desc: 'Calcula tu puntaje con las ponderaciones de la carrera que quieres.', fuentes: [S.paes],
    ayuda: ['Cada carrera publica sus ponderaciones: tienen que sumar 100%. Las pruebas van de 100 a 1.000 puntos.', 'Si la carrera pide Historia o Ciencias, usa el puntaje más alto de los dos.'],
    campos: [num('nem', 'NEM', 750, 'puntos'), num('rk', 'Ranking', 780, 'puntos'), num('cl', 'Competencia Lectora', 700, 'puntos'), num('m1', 'Matemática M1', 680, 'puntos'), num('ot', 'Historia o Ciencias', 650, 'puntos'), num('m2', 'Matemática M2', 0, 'puntos'), pct('pn', 'Pondera NEM', 10), pct('pr', 'Pondera Ranking', 25), pct('pc', 'Pondera Lectora', 20), pct('p1', 'Pondera M1', 35), pct('po', 'Pondera Historia o Ciencias', 10), pct('p2', 'Pondera M2', 0)],
    calcular(v) { const P = [['NEM', v.nem, v.pn], ['Ranking', v.rk, v.pr], ['Competencia Lectora', v.cl, v.pc], ['Matemática M1', v.m1, v.p1], ['Historia o Ciencias', v.ot, v.po], ['Matemática M2', v.m2, v.p2]], s = P.reduce((a, x) => a + x[2], 0); if (Math.abs(s - 100) > 0.01) return error(`Las ponderaciones suman ${n(s)}% y tienen que sumar 100%.`); if (P.some(x => x[1] > 1000)) return error('Los puntajes van de 100 a 1.000.'); const t = P.reduce((a, x) => a + x[1] * x[2] / 100, 0), m = P.filter(x => x[2] > 0).sort((a, b) => b[2] - a[2])[0]; return salida('Puntaje ponderado', t, P.filter(x => x[2] > 0).map(x => [`${x[0]} (${n(x[2])}%)`, x[1] * x[2] / 100, 'num', 'puntos']), `Lo que más pesa es ${m[0]}: 50 puntos más ahí suben tu ponderado en ${n(m[2] / 2)}.`, { f: 'num', u: 'puntos' }); },
    claves: [/\bpaes\b/, /ponderado/, /puntaje/] });

  V({ id: 'nota-escala-1-a-7', prioridad: 3, titulo: 'Nota de 1 a 7', corto: 'Según puntaje y exigencia', desc: 'Pasa el puntaje de una prueba a nota con la escala chilena.', fuentes: [{ t: 'Mineduc: decreto 67 de evaluación', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255' }],
    ayuda: ['La nota 4,0 se obtiene justo al llegar al porcentaje de exigencia. Lo habitual es 60%.'],
    campos: [num('pt', 'Puntaje obtenido', 32, 'puntos'), num('max', 'Puntaje máximo', 50, 'puntos'), pct('ex', 'Exigencia', 60)],
    calcular(v) { const e = v.ex / 100; if (!(v.max > 0) || !(e > 0 && e < 1)) return error('Revisa el puntaje máximo y la exigencia.'); const p = Math.min(v.max, pos(v.pt)), c = v.max * e, x = p < c ? 1 + 3 * p / c : 4 + 3 * (p - c) / (v.max - c), r = Math.round(x * 10 + 1e-9) / 10; return salida('Tu nota', r.toLocaleString('es-CL', { minimumFractionDigits: 1 }), [['Porcentaje de logro', p / v.max * 100, 'pct'], ['Puntaje para el 4,0', c, 'num', 'puntos']], r >= 4 ? 'Aprobado.' : `Faltaron ${n(c - p, 1)} puntos para el 4,0.`, { f: 'texto' }); },
    claves: [/\bnota\b/, /escala de notas/, /exigencia/] });

  V({ id: 'promedio-notas', prioridad: 6, titulo: 'Qué nota necesitas', corto: 'Para pasar el ramo', desc: 'La nota que te falta en el examen para llegar al promedio.', fuentes: [{ t: 'Mineduc: decreto 67 de evaluación', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255' }],
    ayuda: ['Usa el peso del examen que aparece en el programa del ramo.'],
    campos: [num('prom', 'Promedio que llevas', 3.8, ''), pct('peso', 'Cuánto vale el examen', 30), num('meta', 'Nota final que quieres', 4, '')],
    calcular(v) { const p = v.peso / 100; if (!(p > 0 && p <= 1)) return error('El examen tiene que valer entre 1% y 100%.'); const x = (v.meta - v.prom * (1 - p)) / p, c = Math.ceil(x * 10 - 1e-9) / 10; return salida('Necesitas un', x > 7 ? 'No alcanza' : Math.max(1, c).toLocaleString('es-CL', { minimumFractionDigits: 1 }), [['Con un 7,0 terminas en', n(v.prom * (1 - p) + 7 * p, 1)], ['Con un 1,0 terminas en', n(v.prom * (1 - p) + p, 1)]], x > 7 ? 'Ni con un 7,0 llegas a esa nota final. Pregunta si hay examen de repetición.' : x <= 1 ? 'Ya llegaste: cualquier nota te sirve.' : `Con un ${n(c, 1)} en el examen llegas a ${n(v.meta, 1)}.`, { f: 'texto' }); },
    claves: [/qu[eé] nota necesito/, /promedio.*(ramo|nota)/, /examen/] });
})();
