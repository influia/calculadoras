/* España: hipoteca, préstamos y ahorro. El euríbor es el último mensual publicado por el Banco de España. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.es.util;
  const { $f, n, D, boe, porTramos, entero, cuota, capital, tipoDe, anosMeses, salida, error, din, num, pct, op, siNo, COR } = U;
  const H = d => U.R(Object.assign({ cat: 'finanzas' }, d));
  const F = {
    bde: { t: 'Banco de España: portal del cliente bancario', url: 'https://clientebancario.bde.es/' },
    eur: { t: 'Euríbor a 12 meses: tipos oficiales', url: 'https://www.euribor.com.es/tipos-oficiales/?serie=euribor_12m' },
    lci: { t: 'Ley 5/2019 de crédito inmobiliario (BOE)', url: boe('BOE-A-2019-3814') },
    cons: { t: 'Ley 16/2011 de crédito al consumo (BOE)', url: boe('BOE-A-2011-10970') },
    irpf: U.F.irpf,
    ts: { t: 'Tesoro Público', url: 'https://www.tesoro.es/' },
    ine: { t: 'INE: IPC', url: 'https://www.ine.es/prensa/ipc_tabla.htm' },
    fgd: { t: 'Fondo de Garantía de Depósitos', url: 'https://www.fgd.es/' }
  };
  const ahorro = b => porTramos(Math.max(0, b), D.ahorro);
  const mes = a => a / 1200;

  H({
    id: 'hipoteca', prioridad: -3, titulo: 'Calculadora de hipoteca', corto: 'La cuota, los intereses y lo que ganas acortando el plazo.',
    desc: 'Calcula la cuota mensual de tu hipoteca fija, los intereses totales y qué pasa si cambias el plazo o el tipo de interés.',
    fuentes: [F.bde, F.lci],
    campos: [din('precio', 'Precio de la vivienda', 220000), din('ent', 'Ahorros que pones de entrada', 50000, 'Aparte necesitas entre un 8 % y un 12 % para impuestos y gastos.'), pct('tin', 'Interés anual (TIN)', 3), num('anos', 'Plazo', 30, 'años'), din('ing', 'Ingresos netos al mes en casa', 2800)],
    calcular(v) {
      const p = (v.precio || 0) - (v.ent || 0), k = v.anos * 12; if (!(p > 0 && k > 0)) return error('Revisa el precio, la entrada y el plazo.');
      const c = cuota(p, mes(v.tin), k), t = c * k, m5 = Math.max(12, k - 60), c5 = cuota(p, mes(v.tin), m5), f = p / v.precio * 100;
      return salida('Cuota al mes', c, [['Dinero que pides', p], ['Financiación sobre el precio', f, 'pct'], ['Intereses en total', t - p], ['Total que devuelves', t], v.ing > 0 && ['Parte de tus ingresos', c / v.ing * 100, 'pct'], ['Con 5 años menos, la cuota sería', c5], ['Y te ahorrarías en intereses', t - c5 * m5]],
        [f > 80 ? 'Pides más del 80 % del precio. Los bancos suelen financiar hasta el 80 % en vivienda habitual.' : '', v.ing > 0 && c / v.ing > 0.35 ? 'La cuota pasa del 35 % de tus ingresos: es difícil que un banco la apruebe.' : '', 'En las primeras cuotas pagas sobre todo intereses. Por eso conviene amortizar pronto.', 'No incluye seguros ni otros productos que te pida el banco. Compara siempre la TAE.'], { barra: [['Capital', p, COR.a], ['Intereses', t - p, COR.b]] });
    },
    claves: [/hipoteca/], desdeTexto: h => ({ precio: h.montos[0], ent: h.montos[0] ? h.montos[1] || 0 : undefined, anos: h.anios || undefined, tin: h.pct || undefined })
  });

  H({
    id: 'hipoteca-variable', prioridad: 1, titulo: 'Hipoteca variable: revisión con el euríbor', corto: 'Cuánto cambia tu cuota en la próxima revisión.',
    desc: 'Calcula tu nueva cuota de hipoteca variable con el último euríbor publicado y tu diferencial, y prueba subidas o bajadas.',
    fuentes: [F.eur, F.bde],
    campos: [din('p', 'Capital que te queda', 120000), num('anos', 'Años que te quedan', 20, 'años'), pct('ant', 'Euríbor de tu última revisión', 2.5, 'Míralo en la carta del banco.'), pct('eur', 'Euríbor nuevo', D.euribor, 'Noviembre de 2026: 3,314 %.'), pct('dif', 'Diferencial', 0.99)],
    calcular(v) {
      const k = v.anos * 12; if (!(v.p > 0 && k > 0)) return error('Escribe el capital y los años que te quedan.');
      const q = e => cuota(v.p, Math.max(0, mes(e + (v.dif || 0))), k), a = q(v.ant || 0), b = q(v.eur || 0), d = b - a;
      return salida('Tu nueva cuota', b, [['Cuota de antes', a], [d >= 0 ? 'Subida al mes' : 'Bajada al mes', Math.abs(d)], [d >= 0 ? 'Pagas de más al año' : 'Ahorras al año', Math.abs(d) * 12], ['Interés nuevo', (v.eur || 0) + (v.dif || 0), 'pct'], ['Si el euríbor sube 1 punto', q((v.eur || 0) + 1)], ['Si baja 1 punto', q((v.eur || 0) - 1)]],
        ['El banco usa el euríbor de uno o dos meses antes de la revisión. Mira en tu escritura cuál es.', 'La cuota se recalcula con el capital que te queda, así que cada año el efecto es menor.']);
    },
    claves: [/euribor|hipoteca variable|revision.*hipoteca/], desdeTexto: h => ({ p: h.montos[0], anos: h.anios || undefined })
  });

  H({
    id: 'cuanta-hipoteca', titulo: '¿Cuánta hipoteca puedo pedir?', corto: 'El precio máximo según tus ingresos y tus ahorros.',
    desc: 'Calcula la hipoteca que te daría un banco según tus ingresos, tus deudas y tus ahorros, y el precio máximo de la vivienda.',
    fuentes: [F.bde],
    campos: [din('ing', 'Ingresos netos al mes en casa', 2800), din('deu', 'Otras cuotas al mes (coche, préstamos)', 150), din('aho', 'Ahorros', 60000), pct('tin', 'Interés anual', 3), num('anos', 'Plazo', 30, 'años'), pct('gas', 'Impuestos y gastos de la compra', 10, 'Entre un 8 % y un 12 % según la comunidad.')],
    calcular(v) {
      if (!(v.ing > 0 && v.anos > 0)) return error('Escribe tus ingresos y el plazo.');
      const c = Math.max(0, v.ing * 0.35 - (v.deu || 0)), p = capital(c, mes(v.tin), v.anos * 12), g = (v.gas || 0) / 100, porAhorro = (v.aho || 0) / (0.2 + g), porCuota = (p + (v.aho || 0)) / (1 + g), pr = Math.min(porAhorro, porCuota), hip = Math.max(0, pr * (1 + g) - (v.aho || 0));
      return salida('Precio máximo de la vivienda', pr, [['Hipoteca', hip], ['Cuota al mes', cuota(hip, mes(v.tin), v.anos * 12)], ['Cuota máxima recomendada (35 %)', c], ['Impuestos y gastos', pr * g], ['Lo que te frena', porAhorro < porCuota ? 'Los ahorros' : 'Los ingresos', 'texto']],
        [porAhorro < porCuota ? 'Podrías pagar una cuota mayor, pero te faltan ahorros: el banco suele prestar hasta el 80 % y el resto, con los gastos, lo pones tú.' : 'Tienes ahorros suficientes. El límite lo pone la cuota que puedes pagar.', 'Hay avales públicos para menores de 35 años que permiten financiar más del 80 %. Pregunta en tu comunidad.']);
    },
    claves: [/cuanta hipoteca|cuanto me (da|presta)|puedo comprar/], desdeTexto: h => ({ ing: h.montos[0], aho: h.montos[1] })
  });

  H({
    id: 'amortizar-hipoteca', titulo: 'Amortizar hipoteca: ¿cuota o plazo?', corto: 'Lo que ahorras adelantando dinero, de las dos formas.',
    desc: 'Compara amortizar tu hipoteca reduciendo la cuota o reduciendo el plazo, con la comisión y los intereses que te ahorras.',
    fuentes: [F.lci, F.bde],
    campos: [din('p', 'Capital que te queda', 130000), num('anos', 'Años que te quedan', 22, 'años'), pct('tin', 'Interés anual', 3), din('am', 'Dinero que adelantas', 10000), pct('com', 'Comisión por adelantar', 0, 'Máximo legal: 0,25 % o 0,15 % en variables y 2 % o 1,5 % en fijas, según los años.')],
    calcular(v) {
      const k = v.anos * 12, i = mes(v.tin); if (!(v.p > 0 && k > 0 && v.am > 0) || v.am >= v.p) return error('Revisa el capital, los años y lo que adelantas.');
      const c = cuota(v.p, i, k), q = v.p - v.am, c2 = cuota(q, i, k), k2 = i ? -Math.log(1 - q * i / c) / Math.log(1 + i) : q / c, com = v.am * (v.com || 0) / 100, a1 = c * k - c2 * k - v.am - com, a2 = c * k - c * k2 - v.am - com;
      return salida('Ahorras reduciendo plazo', a2, [['Ahorras reduciendo cuota', a1], ['Terminas antes', anosMeses(k - k2), 'texto'], ['O tu cuota baja de', c], ['a', c2], com > 0 && ['Comisión', com]],
        ['Reducir plazo ahorra más intereses, porque debes dinero menos tiempo. Reducir cuota te da más margen cada mes.', `Tu dinero «rinde» el ${n(v.tin)} % sin riesgo ni impuestos. Si tienes un depósito que da más después de impuestos, compensa esperar.`, 'Si compraste antes de 2013, puedes deducir en la Renta el 15 % de lo pagado, hasta 9.040 € al año.']);
    },
    claves: [/amortizar|adelantar.*hipoteca|cancelar.*hipoteca/], desdeTexto: h => ({ p: h.montos[0], am: h.montos[1], anos: h.anios || undefined })
  });

  H({
    id: 'hipoteca-fija-o-variable', titulo: 'Hipoteca fija o variable', corto: 'El euríbor medio que hace empatar las dos.',
    desc: 'Compara una hipoteca fija con una variable y calcula el euríbor medio a partir del que te compensa la fija.',
    fuentes: [F.eur, F.bde],
    campos: [din('p', 'Dinero que pides', 160000), num('anos', 'Plazo', 25, 'años'), pct('fija', 'Interés de la fija', 3), pct('dif', 'Diferencial de la variable', 0.6), pct('eur', 'Euríbor medio que esperas', 2.6)],
    calcular(v) {
      const k = v.anos * 12; if (!(v.p > 0 && k > 0)) return error('Escribe el importe y el plazo.');
      const a = cuota(v.p, mes(v.fija), k), b = cuota(v.p, mes((v.eur || 0) + (v.dif || 0)), k), e = v.fija - (v.dif || 0);
      return salida('Empatan con un euríbor medio del', e, [['Cuota fija', a], ['Cuota variable con tu previsión', b], ['Diferencia en toda la hipoteca', Math.abs(a - b) * k], ['Variable con el euríbor de hoy', cuota(v.p, mes(D.euribor + (v.dif || 0)), k)]],
        [`Si el euríbor queda de media por debajo del ${n(e)} %, sale mejor la variable. Si queda por encima, la fija.`, `El último euríbor mensual es del ${n(D.euribor, 3)} %.`, 'Con la fija pagas por la tranquilidad de saber siempre tu cuota.'], { f: 'pct' });
    },
    claves: [/fija o variable|tipo fijo/], desdeTexto: h => ({ p: h.montos[0], anos: h.anios || undefined })
  });

  H({
    id: 'prestamo-personal', prioridad: -1, titulo: 'Calculadora de préstamo personal', corto: 'La cuota, los intereses y la TAE con comisiones.',
    desc: 'Calcula la cuota de un préstamo personal, los intereses y la TAE real con comisiones de apertura y seguros.',
    fuentes: [F.cons, F.bde],
    campos: [din('p', 'Dinero que pides', 10000), pct('tin', 'Interés anual (TIN)', 7.5), num('m', 'Plazo', 60, 'meses'), pct('ap', 'Comisión de apertura', 1), din('seg', 'Seguro al mes', 0)],
    calcular(v) {
      if (!(v.p > 0 && v.m > 0)) return error('Escribe el importe y el plazo.');
      const c = cuota(v.p, mes(v.tin), v.m), com = v.p * (v.ap || 0) / 100, s = c + (v.seg || 0), i = tipoDe(v.p - com, s, v.m), t = s * v.m + com;
      return salida('Cuota al mes', s, [['Intereses', c * v.m - v.p], ['Comisión de apertura', com], v.seg > 0 && ['Seguros', v.seg * v.m], ['Total que pagas', t], ['TAE', (Math.pow(1 + i, 12) - 1) * 100, 'pct']],
        ['Compara préstamos por la TAE, que ya mete las comisiones, y no por el TIN.', 'Tienes 14 días para echarte atrás sin dar explicaciones. Si lo devuelves antes de tiempo, la comisión máxima es del 1 %, o del 0,5 % en el último año.'], { barra: [['Préstamo', v.p, COR.a], ['Coste', t - v.p, COR.b]] });
    },
    claves: [/prestamo|credito/], desdeTexto: h => ({ p: h.montos[0], tin: h.pct || undefined, m: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  H({
    id: 'tarjeta-revolving', titulo: 'Tarjeta revolving: lo que cuesta de verdad', corto: 'Cuánto tardas en pagar con una cuota pequeña.',
    desc: 'Calcula cuántos meses y cuántos intereses pagas con una tarjeta revolving, y si su interés puede ser usura.',
    fuentes: [F.bde, F.cons],
    campos: [din('p', 'Deuda', 2000), pct('tae', 'Interés anual', 21), din('c', 'Cuota al mes', 60), din('ex', 'Si pagaras cada mes', 120)],
    calcular(v) {
      const i = mes(v.tae); if (!(v.p > 0 && v.c > 0)) return error('Escribe la deuda y la cuota.');
      if (v.c <= v.p * i) return error(`Con esa cuota no terminas nunca: solo de intereses son ${$f(v.p * i)} al mes.`);
      const k = c => i ? -Math.log(1 - v.p * i / c) / Math.log(1 + i) : v.p / c, a = k(v.c), b = v.ex > v.c ? k(v.ex) : 0;
      return salida('Tardas en pagarla', anosMeses(Math.ceil(a)), [['Intereses', a * v.c - v.p], ['Total que pagas', a * v.c], b > 0 && ['Pagando más, tardas', anosMeses(Math.ceil(b)), 'texto'], b > 0 && ['Y ahorras en intereses', a * v.c - b * v.ex]],
        ['La cuota baja engaña: casi todo son intereses y la deuda apenas se mueve.', 'El Tribunal Supremo considera usura un interés que pase en más de 6 puntos la media de estas tarjetas. Si te ocurre, puedes reclamar todo lo pagado por encima del capital.'], { f: 'texto' });
    },
    claves: [/revolving|tarjeta de credito|deuda.*tarjeta/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], tae: h.pct || undefined })
  });

  H({
    id: 'interes-compuesto', prioridad: -3, titulo: 'Calculadora de interés compuesto', corto: 'Cuánto crece tu dinero ahorrando cada mes.',
    desc: 'Calcula cuánto tendrás con una aportación mensual y una rentabilidad, después de impuestos y descontando la inflación.',
    fuentes: [F.bde, F.irpf],
    campos: [din('ini', 'Dinero inicial', 5000), din('ap', 'Aportación al mes', 200), pct('r', 'Rentabilidad anual', 5), num('anos', 'Años', 20, 'años'), pct('ipc', 'Inflación anual', 2)],
    calcular(v) {
      const k = v.anos * 12; if (!(k > 0)) return error('Escribe los años.');
      const i = Math.pow(1 + (v.r || 0) / 100, 1 / 12) - 1, t = (v.ini || 0) * Math.pow(1 + i, k) + (i ? (v.ap || 0) * (Math.pow(1 + i, k) - 1) / i : (v.ap || 0) * k), a = (v.ini || 0) + (v.ap || 0) * k, q = ahorro(t - a);
      return salida('Tendrás', t, [['Lo que has puesto', a], ['Lo que ha crecido', t - a], ['Impuestos al sacarlo todo', q], ['Limpio', t - q], ['Equivale hoy a', (t - q) / Math.pow(1 + (v.ipc || 0) / 100, v.anos)]],
        ['Los intereses generan más intereses: por eso los últimos años son los que más suman.', 'La rentabilidad no está garantizada. Con fondos puedes cambiar de uno a otro sin pagar impuestos hasta que saques el dinero.'], { barra: [['Aportado', a, COR.a], ['Crecimiento', Math.max(0, t - a), COR.c]] });
    },
    claves: [/interes compuesto|invertir|fondo indexado|ahorr/], desdeTexto: h => ({ ap: h.mensual ? h.montos[0] : undefined, ini: h.mensual ? 0 : h.montos[0], anos: h.anios || undefined, r: h.pct || undefined })
  });

  H({
    id: 'deposito-plazo-fijo', titulo: 'Calculadora de depósitos', corto: 'Lo que ganas a plazo fijo, ya sin impuestos.',
    desc: 'Calcula los intereses de un depósito a plazo fijo o de una cuenta remunerada, la retención del 19 % y si gana a la inflación.',
    fuentes: [F.fgd, F.irpf],
    campos: [din('p', 'Dinero', 10000), pct('tae', 'TAE', 2.4), num('m', 'Meses', 12, 'meses'), pct('ipc', 'Inflación anual', D.ipc12)],
    calcular(v) {
      if (!(v.p > 0 && v.m > 0)) return error('Escribe el dinero y los meses.');
      const g = v.p * (Math.pow(1 + (v.tae || 0) / 100, v.m / 12) - 1), r = g * 0.19, real = (v.p + g - r) / Math.pow(1 + (v.ipc || 0) / 100, v.m / 12) - v.p;
      return salida('Intereses limpios', g - r, [['Intereses brutos', g], ['Retención (19 %)', -r], ['Tendrás', v.p + g - r], [real >= 0 ? 'Ganas poder de compra' : 'Pierdes poder de compra', Math.abs(real)], ['TAE después de impuestos', (v.tae || 0) * 0.81, 'pct']],
        [v.p > 100000 ? 'El fondo de garantía cubre 100.000 € por persona y banco. Con más dinero, repártelo.' : 'Tu dinero está cubierto hasta 100.000 € por persona y banco.', 'Si tus intereses y ganancias del año pasan de 6.000 €, pagarás algo más en la Renta.']);
    },
    claves: [/deposito|plazo fijo|cuenta remunerada/], desdeTexto: h => ({ p: h.montos[0], tae: h.pct || undefined, m: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  H({
    id: 'letras-del-tesoro', titulo: 'Letras del Tesoro', corto: 'Cuánto inviertes, cuánto cobras y lo que paga a Hacienda.',
    desc: 'Calcula lo que pagas hoy por unas Letras del Tesoro, lo que cobras al vencimiento y la ganancia después de impuestos.',
    fuentes: [F.ts, F.irpf],
    campos: [num('n', 'Letras (de 1.000 € cada una)', 5), pct('r', 'Rentabilidad de la subasta', 2.5, 'Mira la última subasta en tesoro.es.'), op('m', 'Plazo', '12', [['3', '3 meses'], ['6', '6 meses'], ['9', '9 meses'], ['12', '12 meses']]), pct('com', 'Comisión del banco', 0, 'Comprando en la web del Tesoro solo hay un 0,15 % al transferirte el dinero.')],
    calcular(v) {
      const k = entero(v.n); if (!k) return error('El mínimo es una letra de 1.000 €.');
      const d = { 3: 91, 6: 182, 9: 273, 12: 364 }[v.m], nom = k * 1000, p = nom / (1 + (v.r || 0) / 100 * d / 360), g = nom - p, q = g * 0.19, c = nom * (v.com || 0) / 100;
      return salida('Ganas limpio', g - q - c, [['Pagas hoy', p], ['Cobras al vencimiento', nom], ['Ganancia', g], ['IRPF (19 %)', -q], c > 0 && ['Comisión', -c]],
        ['Se compran con descuento: pagas menos de 1.000 € y cobras 1.000.', 'No llevan retención, pero la ganancia se declara en la Renta. Guarda el dinero de los impuestos.']);
    },
    claves: [/letras?( del tesoro)?\b|tesoro/], desdeTexto: h => ({ n: h.montos[0] ? Math.floor(h.montos[0] / 1000) || h.montos[0] : undefined, r: h.pct || undefined })
  });

  H({
    id: 'objetivo-de-ahorro', titulo: 'Cuánto ahorrar para una meta', corto: 'La entrada de un piso, un coche o un viaje.',
    desc: 'Calcula cuánto tienes que guardar al mes para llegar a una cantidad en una fecha, contando los intereses.',
    fuentes: [F.bde],
    campos: [din('meta', 'Cantidad que necesitas', 40000), din('ten', 'Lo que ya tienes', 8000), num('m', 'Meses', 48, 'meses'), pct('r', 'Rentabilidad anual neta', 2), din('ing', 'Tus ingresos netos al mes', 1800)],
    calcular(v) {
      if (!(v.meta > 0 && v.m > 0)) return error('Escribe la meta y los meses.');
      const i = mes(v.r), f = Math.pow(1 + i, v.m), falta = Math.max(0, v.meta - (v.ten || 0) * f), a = i ? falta * i / (f - 1) : falta / v.m;
      return salida('Ahorra al mes', a, [['Te falta', Math.max(0, v.meta - (v.ten || 0))], ['Total que aportas', a * v.m], ['Intereses que ganas', Math.max(0, v.meta - (v.ten || 0) - a * v.m)], v.ing > 0 && ['Parte de tus ingresos', a / v.ing * 100, 'pct'], ['Con un año más de plazo', cuotaMeta(v, i)]],
        v.ing > 0 && a / v.ing > 0.3 ? 'Es más del 30 % de tus ingresos. Prueba con más meses o una meta menor.' : 'Programa una transferencia automática el día que cobras: así ahorras antes de gastar.');
    },
    claves: [/meta|juntar|ahorrar para/], desdeTexto: h => ({ meta: h.montos[0], m: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });
  function cuotaMeta(v, i) { const m = v.m + 12, f = Math.pow(1 + i, m), q = Math.max(0, v.meta - (v.ten || 0) * f); return i ? q * i / (f - 1) : q / m; }

  H({
    id: 'inflacion', prioridad: -1, titulo: 'Calculadora de inflación', corto: 'Lo que vale hoy el dinero de hace años, y al revés.',
    desc: 'Calcula cuánto poder de compra pierde tu dinero con la inflación y cuánto necesitarás para comprar lo mismo.',
    fuentes: [F.ine],
    campos: [din('p', 'Cantidad', 1000), pct('ipc', 'Inflación anual', D.ipc12, 'La última interanual, de noviembre de 2026, es del 4 %.'), num('anos', 'Años', 5, 'años')],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe la cantidad.');
      const f = Math.pow(1 + (v.ipc || 0) / 100, v.anos || 0);
      return salida('Necesitarás para comprar lo mismo', v.p * f, [['Lo que podrás comprar con esa cantidad', v.p / f], ['Poder de compra que pierdes', (1 - 1 / f) * 100, 'pct'], ['Los precios suben en total', (f - 1) * 100, 'pct']],
        'El dinero parado en la cuenta pierde valor cada año, aunque el número no cambie. Para actualizar una renta con el IPC exacto entre dos fechas, usa la calculadora del INE.');
    },
    claves: [/inflacion|\bipc\b/], desdeTexto: h => ({ p: h.montos[0], anos: h.anios || undefined, ipc: h.pct || undefined })
  });

  H({
    id: 'presupuesto-50-30-20', titulo: 'Presupuesto 50/30/20', corto: 'Reparte tu sueldo entre necesidades, gustos y ahorro.',
    desc: 'Reparte tus ingresos netos con la regla 50/30/20 y comprueba si tu vivienda y tus gastos fijos se pasan.',
    fuentes: [F.bde],
    campos: [din('ing', 'Ingresos netos al mes', 1800), din('viv', 'Vivienda (alquiler o hipoteca)', 650), din('fij', 'Otros gastos necesarios', 450), din('gus', 'Ocio y caprichos', 350)],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      const nec = (v.viv || 0) + (v.fij || 0), aho = v.ing - nec - (v.gus || 0);
      return salida('Puedes ahorrar al mes', aho, [['Necesidades: gastas', nec], ['Necesidades: recomendado (50 %)', v.ing * 0.5], ['Gustos: gastas', v.gus || 0], ['Gustos: recomendado (30 %)', v.ing * 0.3], ['Ahorro recomendado (20 %)', v.ing * 0.2], ['Vivienda sobre tus ingresos', (v.viv || 0) / v.ing * 100, 'pct']],
        [aho < 0 ? 'Gastas más de lo que ingresas: empieza por recortar ahí.' : aho >= v.ing * 0.2 ? 'Ahorras el 20 % o más. Vas muy bien.' : 'Te falta algo para llegar al 20 % de ahorro.', nec > v.ing * 0.5 ? 'Tus gastos necesarios pasan de la mitad. Es habitual en ciudades caras: ajusta los gustos.' : ''], { barra: [['Necesidades', nec, COR.a], ['Gustos', v.gus || 0, COR.d], ['Ahorro', Math.max(0, aho), COR.c]] });
    },
    claves: [/presupuesto|50.?30.?20|repartir.*sueldo/], desdeTexto: h => ({ ing: h.montos[0] })
  });

  H({
    id: 'fondo-de-emergencia', titulo: 'Fondo de emergencia', corto: 'El colchón que necesitas y cuánto tardas en juntarlo.',
    desc: 'Calcula tu colchón de ahorro según tus gastos y lo estable que es tu trabajo, y en cuántos meses lo consigues.',
    fuentes: [F.bde],
    campos: [din('g', 'Gastos necesarios al mes', 1200), op('t', 'Tu trabajo', '4', [['3', 'Muy estable (funcionario, dos sueldos)'], ['4', 'Indefinido'], ['6', 'Temporal o un solo sueldo en casa'], ['9', 'Autónomo']]), din('ten', 'Lo que ya tienes', 1500), din('a', 'Puedes ahorrar al mes', 200)],
    calcular(v) {
      if (!(v.g > 0)) return error('Escribe tus gastos.');
      const m = v.g * +v.t, f = Math.max(0, m - (v.ten || 0));
      return salida('Tu fondo de emergencia', m, [['Meses de gastos', +v.t, 'entero'], ['Te falta', f], v.a > 0 && ['Lo consigues en', anosMeses(Math.ceil(f / v.a)), 'texto'], ['Hoy aguantas', (v.ten || 0) / v.g, 'num', 'meses']],
        'Tenlo en una cuenta separada de la que uses a diario y que puedas sacar en el momento, sin penalización.');
    },
    claves: [/emergencia|colchon/], desdeTexto: h => ({ g: h.montos[0] })
  });

  H({
    id: 'vivir-de-rentas', titulo: 'Cuánto necesito para vivir de rentas', corto: 'La regla del 4 %, con los impuestos españoles.',
    desc: 'Calcula el capital que necesitas para vivir de tus inversiones con la regla del 4 % y cuánto tardarías en juntarlo.',
    fuentes: [F.irpf, F.bde],
    campos: [din('g', 'Lo que quieres gastar al mes', 1500), pct('ret', 'Retirada anual', 4), din('ten', 'Lo que ya tienes', 30000), din('a', 'Ahorro al mes', 600), pct('r', 'Rentabilidad anual por encima de la inflación', 4)],
    calcular(v) {
      if (!(v.g > 0 && v.ret > 0)) return error('Escribe el gasto y la retirada.');
      /* Se supone que la mitad de cada retirada es ganancia y paga la escala del ahorro */
      let b = v.g * 12; for (let j = 0; j < 40; j++) b = v.g * 12 + ahorro(b * 0.5);
      const c = b / (v.ret / 100), i = Math.pow(1 + (v.r || 0) / 100, 1 / 12) - 1; let s = v.ten || 0, m = 0; while (s < c && m < 1200) { s = s * (1 + i) + (v.a || 0); m++; }
      return salida('Capital que necesitas', c, [['Retirada al año, con impuestos', b], ['Impuestos aproximados', b - v.g * 12], ['Lo consigues en', m >= 1200 ? 'más de 100 años' : anosMeses(m), 'texto']],
        ['La regla del 4 % viene de estudios con datos de Estados Unidos y 30 años de retirada. Para más tiempo, usa un 3 % o un 3,5 %.', 'La cuenta supone que la mitad de lo que sacas es ganancia. No tiene en cuenta tu futura pensión.']);
    },
    claves: [/vivir de (las )?rentas|independencia financiera|regla del 4/], desdeTexto: h => ({ g: h.montos[0] })
  });

  H({
    id: 'comisiones-fondos', titulo: 'Lo que cuestan las comisiones de un fondo', corto: 'Un 1 % menos al año cambia mucho el resultado.',
    desc: 'Compara dos fondos de inversión con distintas comisiones y calcula cuánto dinero pierdes con los años.',
    fuentes: [{ t: 'CNMV: guía de fondos de inversión', url: 'https://www.cnmv.es/' }],
    campos: [din('ini', 'Inversión inicial', 10000), din('ap', 'Aportación al mes', 150), pct('r', 'Rentabilidad antes de comisiones', 6), pct('c1', 'Comisión total del fondo A', 1.7), pct('c2', 'Comisión total del fondo B', 0.25), num('anos', 'Años', 20, 'años')],
    calcular(v) {
      const k = v.anos * 12, f = c => { const i = Math.pow(1 + ((v.r || 0) - (c || 0)) / 100, 1 / 12) - 1; return (v.ini || 0) * Math.pow(1 + i, k) + (i ? (v.ap || 0) * (Math.pow(1 + i, k) - 1) / i : (v.ap || 0) * k); }, a = f(v.c1), b = f(v.c2);
      return salida('Diferencia al final', Math.abs(b - a), [['Con el fondo A', a], ['Con el fondo B', b], ['Has puesto', (v.ini || 0) + (v.ap || 0) * k], ['La diferencia supone', Math.abs(b - a) / Math.max(a, b) * 100, 'pct']],
        'Mira los «gastos corrientes» en el documento de datos fundamentales del fondo. Se descuentan cada día, sin que veas el cargo.');
    },
    claves: [/comision.*fondo|fondo.*comision/], desdeTexto: h => ({ ini: h.montos[0], anos: h.anios || undefined })
  });
})();
