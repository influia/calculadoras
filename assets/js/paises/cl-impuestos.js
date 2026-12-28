/* Chile: impuestos y SII. Cifras en cl.js. */
(function () {
  'use strict';
  const { $f, n, D, F, impuesto, unico, global, topeAFP, liquido, entero, pos, parse, dias, fecha, ufDia, error, salida, R, din, pct, dt, num, op, siNo, campoAFP, COR, m0, NOTA_UF } = window.Calc.paises.cl.util;
  const I = d => R(Object.assign({ cat: 'impuestos', prioridad: 5 }, d));
  const UTA = D.uta, UTM = D.utm, UF = D.uf;
  const uno = k => h => m0(h) && { [k]: m0(h) };
  const S = {
    herencia: { t: 'Ley 16.271: impuesto a las herencias y donaciones', url: 'https://www.bcn.cl/leychile/navegar?idLey=16271' },
    contrib: { t: 'SII: contribuciones del segundo semestre de 2026', url: 'https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html' },
    may65: { t: 'SII: exención de contribuciones para mayores de 65', url: 'https://www.sii.cl/noticias/2026/111126noti01pcr.htm' },
    permiso: { t: 'Ley de Rentas Municipales (DL 3.063): permiso de circulación', url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967' },
    iva: { t: 'Ley sobre Impuesto a las Ventas y Servicios (DL 825)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=6369' },
    renta: { t: 'Ley sobre Impuesto a la Renta (DL 824)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368' },
    timbres: { t: 'Ley de Timbres y Estampillas (DL 3.475)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=7137' },
    codigo: { t: 'Código Tributario, artículos 53 y 97', url: 'https://www.bcn.cl/leychile/navegar?idNorma=6374' }
  };

  I({ id: 'iva', prioridad: 1, titulo: 'IVA 19%', corto: 'Agregar o quitar', desc: 'Suma el IVA a un precio neto o sácalo de un precio final.', fuentes: [S.iva],
    ayuda: ['La tasa es de 19%. Para quitar el IVA hay que dividir por 1,19, no restar 19%.'],
    campos: [din('monto', 'Monto', 100000), op('modo', 'Qué quieres hacer', 'sumar', [['sumar', 'Agregar el IVA a un neto'], ['quitar', 'Sacar el IVA de un total']])],
    calcular(v) { const net = v.modo === 'sumar' ? v.monto : v.monto / 1.19; return salida(v.modo === 'sumar' ? 'Precio con IVA' : 'Precio neto', v.modo === 'sumar' ? net * 1.19 : net, [['Neto', net], ['IVA (19%)', net * 0.19], ['Total', net * 1.19]], v.modo === 'sumar' ? `Al neto se le suman ${$f(net * 0.19)} de IVA.` : `Dentro de ${$f(v.monto)} hay ${$f(net * 0.19)} de IVA.`, { barra: [['Neto', net, COR.a], ['IVA', net * 0.19, COR.b]] }); },
    claves: [/\biva\b/], desdeTexto: h => m0(h) && { monto: m0(h), modo: /sin iva|quitar|sacar|neto/.test(h.texto || '') ? 'quitar' : 'sumar' } });

  I({ id: 'boleta-honorarios', prioridad: 1, titulo: 'Boleta de honorarios', corto: 'Bruto, líquido y retención', desc: 'Cuánto recibes por tu boleta y de cuánto hacerla para cobrar un líquido.', fuentes: [F.honor],
    ayuda: ['La retención es de 15,25% en 2026, 16% en 2027 y 17% en 2028. Cuenta la fecha de la boleta.', 'La retención no es un impuesto final: se usa para tus cotizaciones y tu impuesto en la declaración de abril.'],
    campos: [din('monto', 'Monto', 500000), op('modo', 'Ese monto es', 'bruto', [['bruto', 'El bruto de la boleta'], ['liq', 'El líquido que quiero recibir']]), op('ano', 'Año de la boleta', '2027', [['2026', '2026 (15,25%)'], ['2027', '2027 (16%)'], ['2028', '2028 (17%)']])],
    calcular(v) { const t = D.retencion[v.ano] / 100, b = v.modo === 'bruto' ? v.monto : v.monto / (1 - t); return salida(v.modo === 'bruto' ? 'Recibes' : 'Haz la boleta por', v.modo === 'bruto' ? b * (1 - t) : b, [['Bruto', b], [`Retención (${n(t * 100)}%)`, b * t], ['Líquido', b * (1 - t)]], v.modo === 'bruto' ? `Te retienen ${$f(b * t)}. Si tu cliente no es empresa, la retención la pagas tú mismo como PPM.` : `Con una boleta de ${$f(b)} te llegan ${$f(b * (1 - t))}.`, { barra: [['Líquido', b * (1 - t), COR.a], ['Retención', b * t, COR.b]] }); },
    claves: [/boleta/, /honorarios/], desdeTexto: h => m0(h) && { monto: m0(h) } });

  I({ id: 'devolucion-renta', prioridad: 2, titulo: 'Devolución de impuestos por honorarios', corto: 'Operación Renta 2027', desc: 'Cuánto te devolverían en 2027 por las boletas de 2026.', fuentes: [F.honor, F.igc],
    ayuda: ['Se restan 30% de gastos presuntos, con tope de 15 UTA, y se calcula el global complementario. De la retención se pagan primero las cotizaciones con cobertura total y después el impuesto.', 'Es una estimación: no incluye cobertura parcial, sueldos ni otros ingresos.'],
    campos: [din('honor', 'Honorarios brutos de 2026', 12000000), campoAFP()],
    calcular(v) { const ret = v.honor * D.retencion[2026] / 100, g = Math.min(v.honor * 0.3, 15 * UTA), imp = global(v.honor - g), obl = v.honor >= 5 * D.imm, c = obl ? Math.min(v.honor * 0.8, topeAFP * 12) * (1.62 + 0.9 + 0.03 + 17 + D.afp[v.afp][1]) / 100 : 0, cob = Math.min(c, ret), s = ret - cob - imp;
      return salida(s >= 0 ? 'Te devolverían' : 'Tendrías que pagar', Math.abs(s), [['Retenciones del año (15,25%)', ret], ['Cotizaciones con cobertura total', cob], ['Gastos presuntos (30%)', g], ['Impuesto global complementario', imp]], obl ? (c > ret ? 'La retención no alcanza a cubrir todas las cotizaciones, por eso no queda devolución.' : 'La devolución es lo que sobra de la retención.') : 'No estás obligado a cotizar porque ganaste menos de 5 sueldos mínimos en el año.'); },
    claves: [/devoluci[oó]n/, /operaci[oó]n renta/, /declaraci[oó]n de renta/], desdeTexto: uno('honor') });

  I({ id: 'global-complementario', prioridad: 3, titulo: 'Global complementario', corto: 'Impuesto anual', desc: 'El impuesto personal por todas tus rentas del año.', fuentes: [F.igc],
    ayuda: [`Usa la tabla del año tributario 2027, con la UTA de diciembre de 2026: ${$f(UTA)}.`],
    campos: [din('renta', 'Renta anual después de rebajas', 24000000), din('cred', 'Impuestos ya pagados o créditos', 0)],
    calcular(v) { const t = impuesto(v.renta, UTA), s = t.imp - pos(v.cred); return salida('Impuesto del año', t.imp, [['Tu tramo', t.tasa, 'pct'], ['Tasa efectiva', v.renta ? t.imp / v.renta * 100 : 0, 'pct'], v.cred > 0 && [s >= 0 ? 'Te falta pagar' : 'Te devuelven', Math.abs(s)]], t.imp ? `Aunque tu tramo es ${n(t.tasa, 1)}%, en promedio pagas el <strong>${n(t.imp / v.renta * 100, 2)}%</strong>.` : `Hasta ${$f(13.5 * UTA)} al año no se paga impuesto.`); },
    claves: [/global complementario/, /impuesto (anual|a la renta)/], desdeTexto: uno('renta') });

  I({ id: 'dos-empleadores', prioridad: 5, titulo: 'Dos empleadores: impuesto de abril', corto: 'Reliquidación anual', desc: 'Cuánto tendrás que pagar si tuviste dos trabajos a la vez.', fuentes: [F.igc, F.previred],
    ayuda: ['Cada empleador calcula el impuesto como si fuera el único. En abril el SII suma los sueldos y cobra la diferencia. Puedes pedir a uno de ellos que retenga más cada mes.'],
    campos: [din('a', 'Imponible en el trabajo 1', 1500000), din('b', 'Imponible en el trabajo 2', 900000), num('meses', 'Meses con los dos trabajos', 12, 'meses'), campoAFP()],
    calcular(v) { const o = { afp: v.afp }, x = liquido(v.a, o), y = liquido(v.b, o), m = Math.min(12, pos(v.meses)), d = (unico(x.base + y.base) - x.imp - y.imp) * m; return salida('A pagar en abril, aprox.', d, [['Impuesto que te retienen al mes', x.imp + y.imp], ['Impuesto que corresponde al mes', unico(x.base + y.base)], ['Conviene guardar cada mes', d / (m || 1)]], d > 0 ? `Guarda ${$f(d / m)} al mes para que la cuenta de abril no te sorprenda.` : 'Con esos sueldos no debería quedar diferencia por pagar.'); },
    claves: [/dos (empleadores|trabajos)/, /reliquidaci[oó]n/] });

  I({ id: 'contribuciones', prioridad: 2, titulo: 'Contribuciones de tu vivienda', corto: 'Según avalúo fiscal', desc: 'Cuánto pagas de contribuciones por cuota y al año.', fuentes: [S.contrib],
    ayuda: ['Usa el avalúo exento y las tasas del segundo semestre de 2026 para vivienda. El avalúo fiscal suele ser menor que el precio de venta: búscalo en sii.cl con tu rol.', 'No incluye el aseo municipal, que a veces viene en la misma cuenta.'],
    campos: [din('av', 'Avalúo fiscal', 110000000)],
    calcular(v) { const c = D.contribuciones, af = pos(v.av - c.exento), t = Math.min(af, c.cambio) * c.t1 / 100 + pos(af - c.cambio) * (c.t2 + c.sobre) / 100; return salida('Cada cuota', t / 4, [['En el año', t], ['Avalúo exento', c.exento], ['Parte que paga', af]], t ? `Pagas ${n(t / v.av * 100, 2)}% del avalúo al año, en abril, junio, septiembre y noviembre.` : `Una vivienda con avalúo de hasta ${$f(c.exento)} no paga contribuciones.`); },
    claves: [/contribuci[oó]n/, /aval[uú]o/, /impuesto territorial/], desdeTexto: uno('av') });

  I({ id: 'exencion-contribuciones-65', prioridad: 2, titulo: 'Contribuciones desde los 65 años', corto: 'Exención del 100%', desc: 'Revisa si cumples para no pagar contribuciones por tu vivienda.', fuentes: [S.may65, F.leyFechas],
    ayuda: ['La Ley 21.850 libera del pago la vivienda principal de quienes tienen 65 años o más. Para que rija desde el 1 de enero de 2027 hay que pedirla en sii.cl hasta el 31 de diciembre de 2026.', 'Se exige tener al menos 50% de los derechos, vivir ahí y estar al día. Entregar datos falsos tiene una multa de 300%.'],
    campos: [num('edad', 'Tu edad', 68, 'años'), siNo('vive', '¿Es tu vivienda principal?', 'si'), siNo('mitad', '¿Tienes el 50% o más de los derechos?', 'si'), siNo('dia', '¿Estás al día con las contribuciones?', 'si'), din('av', 'Avalúo fiscal', 110000000)],
    calcular(v) { const c = D.contribuciones, af = pos(v.av - c.exento), t = Math.min(af, c.cambio) * c.t1 / 100 + pos(af - c.cambio) * (c.t2 + c.sobre) / 100, f = [v.edad < 65 && 'tener 65 años', v.vive === 'no' && 'que sea tu vivienda principal', v.mitad === 'no' && 'tener al menos 50% de los derechos', v.dia === 'no' && 'ponerte al día'].filter(Boolean); return salida(f.length ? 'Todavía no cumples' : 'Ahorro al año', f.length ? 'Faltan requisitos' : t, [['Lo que pagas hoy al año', t], ['Por cuota', t / 4]], f.length ? `Te falta ${f.join(', ')}.` : t ? 'Cumples las condiciones principales. Pide la exención en sii.cl con tu clave tributaria.' : 'Con ese avalúo tu vivienda ya está exenta.', f.length ? { f: 'texto' } : {}); },
    claves: [/contribuciones.*(65|adulto mayor|tercera edad)/, /exenci[oó]n/] });

  /* Impuesto de herencia sobre la base ya sin exención */
  const TH = [[0, 1, 0], [80, 2.5, 1.2], [160, 5, 5.2], [320, 7.5, 13.2], [480, 10, 25.2], [640, 15, 57.2], [800, 20, 97.2], [1200, 25, 157.2]];
  const herencia = (x, ex, rec) => { const b = pos(x / UTA - ex); let t = TH[0]; for (const k of TH) if (b > k[0]) t = k; return (b * t[1] / 100 - t[2]) * UTA * (1 + rec); };
  const PAR = [['directo', 'Cónyuge, hijo o padre'], ['colat', 'Hermano, sobrino, tío o primo'], ['otro', 'Sin parentesco cercano']];

  I({ id: 'impuesto-herencia', prioridad: 3, titulo: 'Impuesto a la herencia', corto: 'Por heredero', desc: 'Cuánto paga cada heredero según lo que recibe y su parentesco.', fuentes: [S.herencia],
    ayuda: ['Cónyuge, convivientes civiles, hijos y padres tienen 50 UTA exentas cada uno. Los parientes hasta cuarto grado, 5 UTA y un recargo de 20%. El resto paga con recargo de 40% y sin exención.', 'Hay que pagarlo dentro de los 2 años del fallecimiento; después corren intereses. La UTA real es la del mes de la muerte.'],
    campos: [din('total', 'Valor de la herencia, sin deudas', 200000000), num('her', 'Herederos en partes iguales', 3, 'personas'), op('par', 'Parentesco', 'directo', PAR)],
    calcular(v) { const c = v.total / Math.max(1, entero(v.her)), t = herencia(c, { directo: 50, colat: 5, otro: 0 }[v.par], { directo: 0, colat: 0.2, otro: 0.4 }[v.par]); return salida('Paga cada heredero', t, [['Cada uno recibe', c], ['Total de la familia', t * Math.max(1, entero(v.her))], v.par === 'directo' && ['Exento por heredero (50 UTA)', 50 * UTA]], t > 0 ? `Equivale al ${n(t / c * 100, 2)}% de lo que recibe cada uno.` : 'No se paga impuesto, pero igual hay que hacer la posesión efectiva y la declaración.'); },
    claves: [/herencia/, /posesi[oó]n efectiva/, /hered/], desdeTexto: uno('total') });

  I({ id: 'impuesto-donaciones', prioridad: 6, titulo: 'Impuesto a las donaciones', corto: 'Dar en vida', desc: 'Cuánto se paga por donar dinero o una propiedad.', fuentes: [S.herencia, { t: 'SII: rebaja transitoria del impuesto a las donaciones', url: 'https://www.sii.cl/noticias/2026/171226noti01pcr.htm' }],
    ayuda: ['La exención es de 5 UTA para cónyuge, hijos y padres. Hermanos, sobrinos, tíos y primos no la tienen y pagan un recargo de 20%. Las tasas son las mismas de la herencia.', 'La Ley 21.850 rebaja a la mitad el impuesto de las donaciones desde diciembre de 2026 y por un año. Se hace por escritura pública, sin autorización judicial, y no puedes donar más de la mitad de tu patrimonio. Está pensada para cónyuge, hijos, nietos y padres.', 'El donante debe inscribirse antes en el registro del SII con una declaración jurada.'],
    campos: [din('monto', 'Valor de lo donado', 60000000), op('par', 'Quién recibe', 'directo', PAR), siNo('reb', '¿Aplicar la rebaja transitoria del 50%?')],
    calcular(v) { const t = herencia(v.monto, v.par === 'directo' ? 5 : 0, { directo: 0, colat: 0.2, otro: 0.4 }[v.par]), r = v.reb === 'si' ? t / 2 : t, h = herencia(v.monto, v.par === 'directo' ? 50 : v.par === 'colat' ? 5 : 0, { directo: 0, colat: 0.2, otro: 0.4 }[v.par]); return salida('Impuesto por la donación', r, [['Lo mismo, como herencia', h], ['Parte del valor', v.monto ? r / v.monto * 100 : 0, 'pct']], r > h ? `Por herencia pagaría ${$f(r - h)} menos, porque la exención es mayor.` : r < h ? `Donar costaría ${$f(h - r)} menos que heredar.` : 'Por donación o por herencia se paga lo mismo.'); },
    claves: [/donaci[oó]n|donar/], desdeTexto: uno('monto') });

  I({ id: 'impuesto-timbres', prioridad: 5, titulo: 'Impuesto de timbres', corto: 'De tu crédito', desc: 'El impuesto que suma cualquier crédito o pagaré.', fuentes: [S.timbres],
    ayuda: ['Es de 0,066% por cada mes o fracción, con tope de 0,8%. En hipotecarios de viviendas DFL 2 baja a 0,2% del total.'],
    campos: [din('monto', 'Monto del crédito', 5000000), num('meses', 'Plazo', 24, 'meses'), siNo('dfl', '¿Es un hipotecario de vivienda DFL 2?')],
    calcular(v) { const t = v.dfl === 'si' ? 0.2 : Math.min(0.8, 0.066 * Math.ceil(pos(v.meses))); return salida('Impuesto', v.monto * t / 100, [['Tasa aplicada', t, 'pct']], v.dfl === 'si' ? 'La tasa especial de 0,2% vale para viviendas DFL 2 de hasta 140 m².' : t >= 0.8 ? 'Desde los 13 meses se paga siempre el tope de 0,8%.' : 'En plazos cortos se paga por mes.'); },
    claves: [/timbre/], desdeTexto: uno('monto') });

  I({ id: 'impuesto-venta-propiedad', prioridad: 4, titulo: 'Impuesto por vender una propiedad', corto: 'Ganancia de capital', desc: 'Si pagas impuesto por la ganancia y cuánto.', fuentes: [S.renta, F.uf],
    ayuda: ['Las personas tienen 8.000 UF de ganancia sin impuesto en toda su vida, sumando todas sus ventas. Lo que supere ese monto puede pagar un 10% único.', 'Hay que haber tenido la propiedad más de 1 año, o 4 si se construyó o subdividió. No vale si vendes a un familiar cercano o a tu propia empresa.', NOTA_UF],
    campos: [num('venta', 'Precio de venta', 6000, 'UF'), num('compra', 'Precio de compra', 3000, 'UF', 'En UF de la fecha de compra.'), num('mej', 'Mejoras declaradas', 0, 'UF'), num('usado', 'Tope que ya usaste en otras ventas', 0, 'UF')],
    calcular(v) { const g = v.venta - v.compra - pos(v.mej), l = Math.max(0, 8000 - pos(v.usado)), e = Math.max(0, g - l); return salida('Impuesto', e * 0.1 * UF, [['Ganancia', Math.max(0, g), 'num', 'UF'], ['Parte sin impuesto', Math.min(l, Math.max(0, g)), 'num', 'UF'], ['Tope que te queda', Math.max(0, l - Math.max(0, g)), 'num', 'UF']], g <= 0 ? 'No hay ganancia, así que no hay impuesto.' : e ? `Pagas 10% sobre ${n(e)} UF.` : 'Toda tu ganancia cabe en las 8.000 UF exentas.'); },
    claves: [/vend(er|o|í).*(casa|departamento|propiedad)/, /ganancia de capital/, /plusval[ií]a/] });

  I({ id: 'impuesto-arriendo', prioridad: 5, titulo: 'Impuesto por arrendar', corto: 'Viviendas DFL 2', desc: 'Qué impuesto pagas por los arriendos que recibes.', fuentes: [{ t: 'SII: viviendas DFL 2 por persona', url: 'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_1759.htm' }, { t: 'Impuesto de 5% al arriendo DFL 2, Ley 21.850', url: 'https://www.nss.cl/pt/blog/arriendo-dfl-2-impuesto-unico-5-reforma-tributaria' }],
    ayuda: ['Las personas pueden tener hasta dos viviendas DFL 2 (hasta 140 m²) y sus arriendos no pagan impuesto. Desde el 1 de enero de 2027 la Ley 21.850 permite elegir un 5% único sobre el arriendo, sin descontar gastos, para las viviendas DFL 2 de hasta 90 m² desde la tercera. No vale si le arriendas a alguien relacionado contigo.', 'Si la vivienda no es DFL 2, el arriendo se suma a tus otras rentas en el global complementario.'],
    campos: [din('arr', 'Arriendo mensual', 450000), op('tipo', 'La vivienda es', 'ex', [['ex', 'Una de tus dos primeras DFL 2'], ['cinco', 'DFL 2 desde la tercera, hasta 90 m²'], ['no', 'No es DFL 2']]), din('otras', 'Tus otras rentas del año', 20000000)],
    calcular(v) { const a = v.arr * 12, t = v.tipo === 'ex' ? 0 : v.tipo === 'cinco' ? a * 0.05 : global(v.otras + a) - global(v.otras); return salida('Impuesto al año', t, [['Arriendos del año', a], ['Te quedan', a - t], ['Si no fuera DFL 2', global(v.otras + a) - global(v.otras)]], v.tipo === 'ex' ? 'Con las dos primeras viviendas DFL 2 no pagas impuesto por el arriendo.' : `Pagas el ${n(t / (a || 1) * 100, 2)}% de lo que recibes. ${v.tipo === 'no' ? 'Puedes tener gastos por rebajar.' : ''}`); },
    claves: [/dfl ?2/, /impuesto.*arriendo/, /arriendo.*impuesto/] });

  const permiso = u => Math.max(0.5, Math.min(u, 60) * 0.01 + Math.max(0, Math.min(u, 120) - 60) * 0.02 + Math.max(0, Math.min(u, 250) - 120) * 0.03 + Math.max(0, Math.min(u, 400) - 250) * 0.04 + Math.max(0, u - 400) * 0.045);
  I({ id: 'permiso-circulacion', prioridad: 1, titulo: 'Permiso de circulación', corto: 'Según la tasación del SII', desc: 'Cuánto pagas por el permiso de tu auto este año.', fuentes: [{ t: 'SII: cómo se determina el valor del permiso de circulación', url: 'https://www.sii.cl/preguntas_frecuentes/tasac_fiscal_vehiculos/001_170_5079.htm' }, S.permiso, F.utm],
    ayuda: ['Busca la tasación fiscal de tu auto en sii.cl: es la base del cálculo, no el precio de mercado. El mínimo es media UTM.', `Usa la UTM de ${D.utmMes}, que es la que corresponde para todo el año. Se paga hasta el 31 de marzo, o en dos cuotas (marzo y agosto).`, 'Necesitas revisión técnica, SOAP y no tener multas pendientes.'],
    campos: [din('tas', 'Tasación fiscal del auto', 9000000)],
    calcular(v) { if (!(v.tas > 0)) return error('Escribe la tasación de tu auto.'); const u = v.tas / UTM, p = permiso(u) * UTM; return salida('Permiso de circulación', p, [['En dos cuotas de', p / 2], ['Parte de la tasación', p / v.tas * 100, 'pct'], ['En UTM', p / UTM, 'num', 'UTM']], 'La escala sube por tramos, de 1% a 4,5%. Cuesta lo mismo en todas las comunas, así que puedes elegir dónde pagarlo.'); },
    claves: [/permiso de circulaci[oó]n/, /patente (del|de mi) auto/], desdeTexto: uno('tas') });

  I({ id: 'compras-internacionales', prioridad: 3, titulo: 'Impuestos de compras por internet', corto: 'AliExpress, Temu, Shein, Amazon', desc: 'Cuánto pagas de IVA y aduana por lo que compras afuera.', fuentes: [{ t: 'Aduanas: compras por internet', url: 'https://www.aduana.cl/cuanto-impuesto-se-paga-al-importar/aduana/2026-09-07/115201.html' }, S.iva],
    ayuda: ['Hasta US$ 500 se paga solo el 19% de IVA, que las tiendas grandes ya cobran al pagar. Sobre ese valor se suma 6% de arancel y el despacho puede cobrar gastos de gestión.', 'Con certificado de origen de un país con tratado (China, Estados Unidos, Europa) el arancel puede ser 0%.'],
    campos: [num('usd', 'Valor de la compra', 120, 'US$'), num('envio', 'Envío y seguro', 10, 'US$'), num('tc', 'Dólar', 1013, 'pesos'), siNo('inc', '¿La tienda ya cobró el IVA?'), siNo('tlc', '¿Tienes certificado de origen con tratado?')],
    calcular(v) { const c = pos(v.usd) + pos(v.envio), ar = v.usd > 500 && v.tlc === 'no' ? c * 0.06 : 0, iva = v.inc === 'si' && v.usd <= 500 ? 0 : (c + ar) * 0.19; return salida('Impuestos', (ar + iva) * v.tc, [['Compra y envío', c * v.tc], ['Arancel (6%)', ar * v.tc], ['IVA (19%)', iva * v.tc], ['Costo final', (c + ar + iva) * v.tc]], v.usd > 500 ? 'Al pasar de US$ 500 paga arancel además del IVA.' : v.inc === 'si' ? 'Si la tienda ya cobró el IVA, no debes pagar de nuevo al recibir. Guarda el comprobante.' : 'Paga solo IVA.'); },
    claves: [/aliexpress|temu|shein|amazon/, /aduana/, /compra.*(internet|internacional|exterior)/] });

  I({ id: 'impuesto-bebidas-alcohol', prioridad: 7, titulo: 'Impuesto a bebidas y alcohol', corto: 'ILA más IVA', desc: 'El impuesto adicional de bebidas, cervezas, vinos y licores.', fuentes: [{ t: 'SII: tasas del impuesto a bebidas y alcohol', url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1250.htm' }],
    ayuda: ['Se calcula sobre el mismo neto que el IVA. Las bebidas con más de 15 g de azúcar por 240 ml pagan 18%; el resto, 10%.'],
    campos: [din('neto', 'Precio neto', 10000), op('tipo', 'Producto', '20.5', [['10', 'Bebida con poca azúcar o agua saborizada (10%)'], ['18', 'Bebida alta en azúcar (18%)'], ['20.5', 'Cerveza, vino o sidra (20,5%)'], ['31.5', 'Pisco, whisky y otros licores (31,5%)']])],
    calcular(v) { const t = +v.tipo; return salida('Precio con impuestos', v.neto * (1.19 + t / 100), [['Neto', v.neto], ['IVA (19%)', v.neto * 0.19], [`Impuesto adicional (${n(t, 1)}%)`, v.neto * t / 100]], `Los impuestos suman ${n(19 + t, 1)}% del neto.`); },
    claves: [/\bila\b|\biaba\b/, /impuesto.*(alcohol|bebida|cerveza|vino)/], desdeTexto: uno('neto') });

  I({ id: 'conversor-utm', prioridad: 2, titulo: 'Conversor de UTM a pesos', corto: 'UTM y UTA', desc: 'Pasa de UTM o UTA a pesos y al revés.', fuentes: [F.utm],
    ayuda: [`UTM de diciembre de 2026: ${$f(D.utmDic)}. UTM de ${D.utmMes}: ${$f(UTM)}. La UTA es la UTM del mes por 12.`, 'La UTM sigue el IPC con un mes de desfase. Se usa en multas, impuestos y trámites.'],
    campos: [num('cant', 'Cantidad', 1, '', ''), op('de', 'Convertir', 'utm', [['utm', 'De UTM a pesos'], ['uta', 'De UTA a pesos'], ['clp', 'De pesos a UTM']]), op('mes', 'Mes', 'ene', [['ene', 'Enero de 2027'], ['dic', 'Diciembre de 2026']])],
    calcular(v) { const u = v.mes === 'ene' ? UTM : D.utmDic, r = v.de === 'utm' ? v.cant * u : v.de === 'uta' ? v.cant * u * 12 : v.cant / u; return salida('Equivale a', r, [['Una UTM', u], ['Una UTA', u * 12]], v.de === 'clp' ? `${$f(v.cant)} son ${n(r, 4)} UTM.` : `${n(v.cant)} ${v.de.toUpperCase()} son <strong>${$f(r)}</strong>.`, v.de === 'clp' ? { f: 'num', u: 'UTM' } : {}); },
    claves: [/\butm\b/, /\buta\b/], desdeTexto: h => m0(h) && { cant: m0(h), de: /\buta\b/.test(h.texto) ? 'uta' : /pesos a utm|a utm /.test(h.texto) ? 'clp' : 'utm' } });

  I({ id: 'conversor-uf', prioridad: 0, titulo: 'Conversor de UF a pesos', corto: 'Con la UF del día', desc: 'Pasa de UF a pesos y de pesos a UF.', fuentes: [F.uf],
    ayuda: ['Funciona con fechas del 10 de diciembre de 2026 al 9 de enero de 2027, con el reajuste oficial de ese período. Para otra fecha escribe la UF a mano.', 'La UF sube cada día según el IPC del mes anterior.'],
    campos: [num('cant', 'Cantidad', 100, '', ''), op('de', 'Convertir', 'uf', [['uf', 'De UF a pesos'], ['clp', 'De pesos a UF']]), dt('dia', 'Fecha', '2027-01-01'), num('otra', 'O escribe el valor de la UF', 0, '$', 'Déjalo en 0 para usar el de la fecha.')],
    calcular(v) { const d = parse(v.dia), u = v.otra > 0 ? v.otra : d && ufDia(d); if (!u) return error('Para esa fecha escribe el valor de la UF a mano: aquí están las del 10 de diciembre de 2026 al 9 de enero de 2027.'); const r = v.de === 'uf' ? v.cant * u : v.cant / u; return salida('Equivale a', r, [['Valor de la UF', '$' + u.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })]], v.de === 'uf' ? `${n(v.cant)} UF son <strong>${$f(r)}</strong>.` : `${$f(v.cant)} son <strong>${n(r)} UF</strong>.`, v.de === 'uf' ? {} : { f: 'num', u: 'UF' }); },
    claves: [/\buf\b/], desdeTexto: h => m0(h) && { cant: m0(h), de: /pesos a uf|a uf /.test(h.texto) ? 'clp' : 'uf' } });

  I({ id: 'multa-f29', prioridad: 4, titulo: 'Multa por atrasar el F29', corto: 'IVA fuera de plazo', desc: 'Intereses y multa por declarar y pagar tarde.', fuentes: [S.codigo],
    ayuda: ['La multa es de 10% y suma 2% por cada mes o fracción de atraso, con tope de 30%. Si el SII te lo detecta en una fiscalización, sube a 20% con tope de 60%. El interés diario es el del segundo semestre de 2026 y cambia cada semestre.', 'El SII suele condonar una parte si pagas por internet. También se reajusta la deuda por IPC.'],
    campos: [din('deuda', 'Impuesto que debes', 500000), num('dias', 'Días de atraso', 45, 'días'), pct('ipc', 'Reajuste por IPC del período', 0.6)],
    calcular(v) { const m = Math.ceil(pos(v.dias) / 30), b = v.deuda * (1 + pos(v.ipc) / 100), mu = pos(v.dias) ? Math.min(30, 10 + 2 * m) : 0, i = b * 0.000213888889 * pos(v.dias); return salida('Total a pagar', b + b * mu / 100 + i, [['Impuesto reajustado', b], [`Multa (${mu}%)`, b * mu / 100], ['Intereses', i]], 'Es el monto antes de condonaciones. Si no puedes pagar, declara igual a tiempo: así evitas la multa por no declarar y puedes pedir un convenio en la Tesorería.'); },
    claves: [/f ?29/, /multa.*(sii|iva)/, /atraso.*iva/], desdeTexto: uno('deuda') });

  I({ id: 'credito-educacion', prioridad: 4, titulo: 'Crédito por gastos en educación', corto: 'Hasta 4,4 UF por hijo', desc: 'Cuánto te devuelven en abril por la educación de tus hijos.', fuentes: [S.renta, F.uf],
    ayuda: ['Es de 4,4 UF por hijo que curse prekínder a cuarto medio con al menos 85% de asistencia. La renta anual del padre y la madre, juntos, no puede superar 792 UF.', NOTA_UF],
    campos: [num('hijos', 'Hijos estudiando', 2, 'hijos'), din('renta', 'Renta anual de los dos padres', 18000000), siNo('mitad', '¿Los dos padres declaran?')],
    calcular(v) { const ok = v.renta <= 792 * UF, c = ok ? entero(v.hijos) * 4.4 * UF : 0; return salida('Crédito', v.mitad === 'si' ? c / 2 : c, [['Por cada hijo', 4.4 * UF], ['Tope de renta anual', 792 * UF]], !ok ? 'La renta conjunta supera el tope, así que no corresponde.' : v.mitad === 'si' ? 'Si declaran los dos, cada uno usa la mitad.' : 'Si el crédito es mayor que tu impuesto, el SII te devuelve la diferencia, aunque no pagues impuestos.'); },
    claves: [/educaci[oó]n/, /colegio/] });

  I({ id: 'rebaja-intereses-hipotecarios', prioridad: 4, titulo: 'Rebaja por intereses hipotecarios', corto: 'Artículo 55 bis', desc: 'Cuánto impuesto recuperas por los intereses de tu crédito de vivienda.', fuentes: [S.renta, F.igc],
    ayuda: ['Se descuentan los intereses pagados en el año con tope de 8 UTA. Con rentas de hasta 90 UTA se rebajan completos, entre 90 y 150 UTA solo una parte, y sobre 150 nada.', 'Si estás casado o hay varios deudores, solo uno puede usar la rebaja.'],
    campos: [din('renta', 'Tu renta tributable del año', 36000000), din('int', 'Intereses pagados en el año', 4000000)],
    calcular(v) { const u = v.renta / UTA, k = u <= 90 ? 1 : u >= 150 ? 0 : (250 - u * 1.667) / 100, r = Math.min(v.int, 8 * UTA) * Math.max(0, Math.min(1, k)), a = global(v.renta) - global(v.renta - r); return salida('Impuesto que recuperas', a, [['Intereses que puedes rebajar', r], ['Tope (8 UTA)', 8 * UTA]], a ? `Recuperas ${n(a / (v.int || 1) * 100, 1)}% de los intereses que pagaste.` : 'Con esa renta no hay impuesto que recuperar.'); },
    claves: [/55 bis/, /intereses.*hipotec/] });

  I({ id: 'primera-categoria', prioridad: 5, titulo: 'Impuesto de primera categoría', corto: 'De 27% a 23%', desc: 'El impuesto de la empresa hoy y con las tasas nuevas.', fuentes: [F.ley, F.leyFechas],
    ayuda: ['La Ley 21.850 baja la tasa general a 25,5% en 2027, 24% en 2028 y 23% en 2029. Las pymes pagan 12,5% hasta 2027, 15% en 2028 y 23% desde 2029.'],
    campos: [din('ut', 'Utilidad tributable del año', 30000000), op('reg', 'Régimen', 'pyme', [['pyme', 'Pro Pyme'], ['gen', 'General']])],
    calcular(v) { const t = v.reg === 'pyme' ? [12.5, 12.5, 15, 23] : [27, 25.5, 24, 23], x = pos(v.ut); return salida('Impuesto por 2026', x * t[0] / 100, [2027, 2028, 2029].map((y, i) => [`Por ${y} (${n(t[i + 1], 1)}%)`, x * t[i + 1] / 100]), v.reg === 'pyme' ? 'La tasa rebajada de las pymes se termina en 2029, cuando las dos quedan en 23%.' : `En 2029 pagarás ${$f(x * 0.04)} menos por la misma utilidad.`); },
    claves: [/primera categor[ií]a/, /impuesto.*(empresa|sociedad)/], desdeTexto: uno('ut') });

  I({ id: 'retiro-utilidades', prioridad: 6, titulo: 'Impuesto por retirar utilidades', corto: 'Para dueños de empresas', desc: 'Cuánto pagas de global complementario al retirar de tu empresa.', fuentes: [S.renta, F.ley],
    ayuda: ['En el régimen Pro Pyme el impuesto pagado por la empresa sirve completo como crédito. En el general hay que devolver una parte: 35% por 2026, que baja a 30% en 2027, 20% en 2028 y desaparece en 2029.'],
    campos: [din('ret', 'Retiro del año', 20000000), din('otras', 'Tus otras rentas del año', 12000000), op('reg', 'Régimen de la empresa', 'pyme', [['pyme', 'Pro Pyme (12,5%)'], ['gen', 'General (27%)']])],
    calcular(v) { const t = v.reg === 'pyme' ? 0.125 : 0.27, c = v.ret * t / (1 - t), dev = v.reg === 'gen' ? c * 0.35 : 0, g = global(v.otras + v.ret + c) - global(v.otras), p = g + dev - c; return salida(p >= 0 ? 'Tendrás que pagar' : 'Te devuelven', Math.abs(p), [['Impuesto que genera el retiro', g], ['Crédito por lo que pagó la empresa', c], dev && ['Restitución del 35%', dev], ['Te queda del retiro', v.ret - p]], `Sumando empresa y dueño, la utilidad pagó en total ${n((c + p) / ((v.ret + c) || 1) * 100, 1)}%.`); },
    claves: [/retir(o|ar).*utilidad/, /dividendo/], desdeTexto: uno('ret') });
})();
