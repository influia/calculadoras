/* España: pensiones y jubilación. Cifras de 2027: RDL 46/2026 (revalorización del 3,5 %) y Ley General de la Seguridad Social. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.es.util;
  const { $f, n, D, boe, porTramos, retencion, entero, leerFecha, masMeses, dias, fecha, mesesEntre, anosMeses, salida, error, din, num, pct, op, dt, siNo, COR } = U;
  const J = d => U.R(Object.assign({ cat: 'jubilacion' }, d));
  const F = {
    lgss: U.F.lgss, ret: U.F.ret,
    cuantias: { t: 'Cuantías de las pensiones en 2027 (GClex)', url: 'https://gclex.es/pensiones-minimas-2027/' },
    subida: { t: 'Pensiones de 2027: subida del 3,5 %, RDL 46/2026', url: 'https://www.gadeasesores.com/pensiones-2027-revalorizacion/' },
    anticipada: { t: 'Tabla de coeficientes de la jubilación anticipada', url: 'https://jubilistos.com/tabla-penalizacion-anticipada' },
    viudedad: { t: 'Pensión de viudedad (BBVA Mi Jubilación)', url: 'https://www.bbvamijubilacion.es/blog/pension-de-viudedad-en-2027/' }
  };
  const P = { max: 3481, maxAnual: 48734, min: { conyuge: 1434.90, sola: 1019, no: 967.30 }, min65: { conyuge: 1434.90, sola: 953.40, no: 901.10 }, pnc: 10045, brecha: 38.20, subida: 3.5 };
  P.mesesPrimerTramo = 65 * 12;

  /* Edad ordinaria en meses. 2026: 66 años y 10 meses (65 con 38 años y 3 meses); desde 2027: 67 (65 con 38 años y 6 meses) */
  const ordinaria = (ano, cot) => ano <= 2026 ? (cot >= 459 ? 780 : 802) : (cot >= 462 ? 780 : 804);
  /* Porcentaje de la base según los meses cotizados, desde 2027 */
  const porcentaje = m => m < 180 ? 0 : Math.min(100, 50 + Math.min(m - 180, 248) * 0.19 + Math.max(0, Math.min(m - 428, 16)) * 0.18);
  const edadTxt = m => anosMeses(m);
  P.ordinaria = ordinaria; P.porcentaje = porcentaje;
  /* Fecha en que se llega a la edad ordinaria: { fecha, edad (meses), cot } */
  function cuando(nace, cotHoy, hoy, sigue) {
    for (let e = 780; e <= 804; e++) {
      const f = masMeses(nace, e), cot = cotHoy + (sigue ? Math.max(0, mesesEntre(hoy, f)) : 0);
      if (e >= ordinaria(f.getFullYear(), cot)) return { fecha: f, edad: e, cot };
    }
  }
  const HOY = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const COTIZADO = [num('anos', 'Años cotizados hasta hoy', 32, 'años'), num('mes', 'y meses', 0, 'meses')];
  const meses = v => entero(v.anos) * 12 + entero(v.mes);

  J({
    id: 'edad-jubilacion', prioridad: 7, titulo: '¿Cuándo me puedo jubilar?', corto: 'Tu fecha de jubilación ordinaria y la primera anticipada.',
    desc: 'Calcula tu edad de jubilación en España según tu fecha de nacimiento y tus años cotizados: ordinaria, anticipada voluntaria y forzosa.',
    fuentes: [F.lgss],
    campos: [dt('nace', 'Fecha de nacimiento', '1966-05-10'), ...COTIZADO, siNo('sigue', '¿Seguirás cotizando hasta entonces?', 'si')],
    calcular(v) {
      const d = leerFecha(v.nace); if (!d) return error('Escribe tu fecha de nacimiento.');
      const hoy = HOY(), x = cuando(d, meses(v), hoy, v.sigue === 'si'), falta = mesesEntre(hoy, x.fecha), antic = masMeses(x.fecha, -24), forz = masMeses(x.fecha, -48);
      return salida('Jubilación ordinaria', fecha(x.fecha), [['Edad ese día', edadTxt(x.edad), 'texto'], falta > 0 && ['Te falta', edadTxt(falta), 'texto'], ['Cotizado ese día', edadTxt(x.cot), 'texto'], ['Porcentaje de la base que cobrarías', porcentaje(x.cot), 'pct'], ['Anticipada voluntaria, desde el', x.cot - 24 >= 420 ? fecha(antic) : 'faltan años cotizados', 'texto'], ['Anticipada por despido, desde el', x.cot - 48 >= 396 ? fecha(forz) : 'faltan años cotizados', 'texto']],
        [x.edad === 780 ? 'Tienes cotización suficiente para jubilarte a los 65 años con el 100 % de tus derechos.' : 'Desde 2027 la edad ordinaria es de 67 años. Baja a 65 para quien ha cotizado 38 años y 6 meses o más.', x.cot < 180 ? 'Hacen falta al menos 15 años cotizados, dos de ellos en los últimos 15, para cobrar una pensión contributiva.' : 'La anticipada voluntaria exige 35 años cotizados y la derivada de un despido, 33.'], { f: 'texto' });
    },
    claves: [/cuando.*(jubil|retir)/, /edad.*jubil/, /jubilarme/], desdeTexto: h => ({ anos: h.anios || undefined })
  });

  J({
    id: 'pension-jubilacion', prioridad: 8, titulo: 'Calculadora de pensión de jubilación', corto: 'Cuánto cobrarás según tu base y tus años cotizados.',
    desc: 'Estima tu pensión de jubilación de 2027 con tu base reguladora, tus años cotizados y si adelantas o retrasas la jubilación.',
    fuentes: [F.lgss, F.cuantias, F.anticipada],
    campos: [din('base', 'Base reguladora mensual', 1800, 'Si no la sabes, calcúlala con la calculadora de base reguladora.'), num('anos', 'Años cotizados al jubilarte', 35, 'años'), num('mes', 'y meses', 0, 'meses'), op('conyuge', 'Situación, para la pensión mínima', 'sola', [['sola', 'Sin cónyuge'], ['conyuge', 'Con cónyuge a cargo'], ['no', 'Con cónyuge no a cargo']]), num('hijos', 'Hijos (complemento de brecha de género)', 0, '', 'Solo si te corresponde el complemento. Máximo 4.')],
    calcular(v) {
      if (!(v.base > 0)) return error('Escribe tu base reguladora.');
      const m = meses(v), p = porcentaje(m); if (!p) return error('Hacen falta al menos 15 años cotizados para cobrar esta pensión.');
      const cal = v.base * p / 100, min = P.min[v.conyuge], pen = Math.min(P.max, Math.max(cal, min)), br = Math.min(4, entero(v.hijos)) * P.brecha, r = retencion({ bruto: (pen + br) * 14, pension: true, edad: 67 });
      return salida('Pensión al mes, en 14 pagas', pen + br, [['Porcentaje por años cotizados', p, 'pct'], ['Pensión calculada', cal], pen > cal && ['Complemento hasta la mínima', pen - cal], cal > P.max && ['Se recorta por el tope máximo', cal - P.max], br > 0 && ['Complemento por hijos', br], ['Pensión al año', (pen + br) * 14], [`Neta al mes, tras IRPF (${n(r.tipo)} %)`, (pen + br) * (1 - r.tipo / 100)]],
        [p < 100 ? `Con ${edadTxt(m)} cotizados cobras el ${n(p)} % de la base. Para el 100 % hacen falta 37 años.` : 'Con 37 años o más cobras el 100 % de la base.', pen > cal ? 'El complemento hasta la pensión mínima depende de tus otros ingresos.' : '', `En 2027 ninguna pensión pasa de ${$f(P.max)} al mes.`]);
    },
    claves: [/pension(?!.*(viud|neta|minim|no contrib))/, /jubilacion/], desdeTexto: h => ({ base: h.montos[0], anos: h.anios || undefined })
  });

  J({
    id: 'base-reguladora', titulo: 'Base reguladora de la jubilación', corto: 'La media de tus bases con la fórmula de 2027.',
    desc: 'Calcula la base reguladora con las dos fórmulas de 2027: los últimos 25 años o las 304 mejores bases de los últimos 308 meses.',
    fuentes: [F.lgss],
    campos: [din('b1', 'Base media de los últimos 5 años', 2300, 'Actualizada con la inflación, salvo los 2 últimos años.'), din('b2', 'Base media de los años 6 a 15', 2000), din('b3', 'Base media de los años 16 a 25', 1700), num('huecos', 'Meses sin cotizar en ese tiempo', 0, 'meses'), din('minima', 'Base mínima para rellenar huecos', 1500.3)],
    calcular(v) {
      if (!(v.b1 > 0)) return error('Escribe tus bases medias.');
      const g = Math.min(180, entero(v.huecos)), rell = Math.min(g, 48) * v.minima + Math.max(0, g - 48) * v.minima / 2;
      /* Los huecos se descuentan del tramo más antiguo */
      const total = m3 => { let q = g, s = 0; for (const [b, m] of [[v.b3 || 0, m3], [v.b2 || 0, 120], [v.b1, 60]]) { const h = Math.min(q, m); s += b * (m - h); q -= h; } return s + rell; };
      const a = total(120) / 350, peor = Math.min(v.b3 || 0, v.b2 || 0, v.b1), b = (total(128) - 4 * (g ? Math.min(peor, v.minima / 2) : peor)) / 354.67;
      return salida('Base reguladora al mes', Math.max(a, b), [['Fórmula de 25 años (300 meses ÷ 350)', a], ['Fórmula nueva (304 meses ÷ 354,67)', b], g > 0 && ['Base con la que se rellenan los huecos', rell / g]],
        ['La Seguridad Social hace las dos cuentas y aplica la que más te conviene.', 'Se divide entre 350 porque la pensión se cobra en 14 pagas y las bases son de 12 meses.', 'Los primeros 48 meses sin cotizar cuentan con la base mínima, y el resto, con la mitad. Las mujeres y algunos hombres tienen un relleno mejor.']);
    },
    claves: [/base reguladora/], desdeTexto: h => ({ b1: h.montos[0] })
  });

  /* Coeficientes reductores (art. 208): meses de adelanto → [<38,5 años, 38,5 a 41,5, 41,5 a 44,5, 44,5 o más] */
  const VOL = { 24: [21, 19, 17, 13], 23: [17.6, 16.5, 15, 12], 22: [14.67, 14, 13.33, 11], 21: [12.57, 12, 11.43, 10], 20: [11, 10.5, 10, 9.2], 19: [9.78, 9.33, 8.89, 8.4], 18: [8.8, 8.4, 8, 7.6], 17: [8, 7.64, 7.27, 6.91], 16: [7.33, 7, 6.67, 6.33], 15: [6.77, 6.46, 6.15, 5.85], 14: [6.29, 6, 5.71, 5.43], 13: [5.87, 5.6, 5.33, 5.07], 12: [5.5, 5.25, 5, 4.75], 11: [5.18, 4.94, 4.71, 4.47], 10: [4.89, 4.67, 4.44, 4.22], 9: [4.63, 4.42, 4.21, 4], 8: [4.4, 4.2, 4, 3.8], 7: [4.19, 4, 3.81, 3.62], 6: [4, 3.82, 3.64, 3.45], 5: [3.83, 3.65, 3.48, 3.3], 4: [3.67, 3.5, 3.33, 3.17], 3: [3.52, 3.36, 3.2, 3.04], 2: [3.38, 3.23, 3.08, 2.92], 1: [3.26, 3.11, 2.96, 2.81] };
  const FORZ1 = [[0.63, 0.58, 0.54, 0.5], [1.25, 1.17, 1.08, 1], [1.88, 1.75, 1.63, 1.5], [2.5, 2.33, 2.17, 2], [3.13, 2.92, 2.71, 2.5], [3.75, 3.5, 3.25, 3]];
  const col = m => m < 462 ? 0 : m < 498 ? 1 : m < 534 ? 2 : 3;
  const coef = (tipo, adel, cot) => { const c = col(cot); if (tipo === 'vol') return VOL[adel][c]; if (adel <= 6) return FORZ1[adel - 1][c]; if (adel <= 21) return VOL[adel][c]; return [0.625, 7 / 12, 0.5417, 0.5][c] * adel; };
  P.coef = coef;
  J({
    id: 'jubilacion-anticipada', prioridad: 7, titulo: 'Jubilación anticipada: cuánto pierdes', corto: 'El recorte mes a mes, voluntaria o por despido.',
    desc: 'Calcula el recorte de tu pensión si te jubilas antes: hasta 24 meses por voluntad propia o 48 por despido, y cuándo lo recuperas.',
    fuentes: [F.lgss, F.anticipada],
    campos: [op('tipo', 'Tipo', 'vol', [['vol', 'Voluntaria'], ['forz', 'Por despido (no voluntaria)']]), num('adel', 'Meses que te adelantas', 12, 'meses'), num('anos', 'Años cotizados al jubilarte', 39, 'años'), num('mes', 'y meses', 0, 'meses'), din('base', 'Base reguladora mensual', 2000)],
    calcular(v) {
      const a = entero(v.adel), max = v.tipo === 'vol' ? 24 : 48, m = meses(v), min = v.tipo === 'vol' ? 420 : 396;
      if (!(v.base > 0) || a < 1 || a > max) return error(`Puedes adelantarte entre 1 y ${max} meses.`);
      if (m < min) return error(`Para esta jubilación hacen falta al menos ${min / 12} años cotizados.`);
      const k = coef(v.tipo, a, m), p = porcentaje(m), sin = Math.min(P.max, v.base * p / 100), con = Math.min(P.max * (1 - 0.005 * Math.ceil(a / 3)), v.base * p / 100 * (1 - k / 100)), d = sin - con;
      return salida('Pensión al mes, en 14 pagas', con, [['Recorte', k, 'pct'], ['Sin adelantar, con lo mismo cotizado', sin], ['Pierdes al mes, para siempre', d], ['Cobras de más por empezar antes', con * a * 14 / 12], d > 0 && ['Esa ventaja se acaba a los', con * a / d / 12, 'num', 'años de la edad ordinaria']],
        [`Con ${edadTxt(m)} cotizados, adelantarte ${a} ${a === 1 ? 'mes' : 'meses'} recorta la pensión un ${n(k)} %.`, 'El recorte es para toda la vida. Si sigues trabajando, además sumas cotización.', v.tipo === 'vol' ? 'En la voluntaria, la pensión que te quede tiene que ser mayor que la mínima que te correspondería a los 65 años.' : 'Hace falta que el despido sea por causas como un ERE, una causa objetiva o el cierre, y llevar 6 meses apuntado al paro.']);
    },
    claves: [/anticipada|prejubil|jubilarme antes|adelantar.*jubil/], desdeTexto: h => ({ adel: h.meses || (h.anios && h.anios <= 4 ? h.anios * 12 : undefined), base: h.montos[0] })
  });

  J({
    id: 'jubilacion-demorada', titulo: 'Retrasar la jubilación: ¿compensa?', corto: 'Un 4 % más por cada año, o un pago único.',
    desc: 'Compara cobrar un 4 % más de pensión por cada año que retrasas la jubilación o un pago único, y cuándo te compensa.',
    fuentes: [F.lgss],
    campos: [din('pension', 'Pensión mensual si te jubilas ya', 1700), num('anos', 'Años que la retrasas', 2, 'años'), num('cot', 'Años cotizados', 40, 'años'), num('vida', 'Años que calculas cobrar la pensión', 20, 'años')],
    calcular(v) {
      const a = entero(v.anos); if (!(v.pension > 0) || a < 1) return error('El incentivo se gana por cada año completo de retraso.');
      const extra = v.pension * 0.04 * a, anual = Math.min(v.pension, P.max) * 14, unico = 800 * Math.pow(anual / 500, 1 / 1.65) * (v.cot >= 44.5 ? 1.1 : 1) * a, dejas = anual * a;
      return salida('Pensión al mes con el incentivo', v.pension + extra, [['Aumento al mes, para siempre', extra], ['Total extra en los años que calculas', extra * 14 * (v.vida || 0)], ['Si prefieres un pago único', unico], ['El aumento supera al pago único a los', unico / (extra * 14), 'num', 'años'], ['Pensión que dejas de cobrar mientras tanto', dejas]],
        ['Durante el retraso sigues cobrando tu sueldo, así que lo que pierdes es la pensión de esos años.', 'También puedes elegir una mezcla: parte en porcentaje y parte en dinero.', v.pension + extra > P.max ? 'Este incentivo puede cobrarse por encima de la pensión máxima, con el límite de la base máxima de cotización.' : ''], { barra: [['Pensión', v.pension, COR.a], ['Aumento', extra, COR.c]] });
    },
    claves: [/demor|retrasar.*jubil|seguir trabajando/], desdeTexto: h => ({ pension: h.montos[0], anos: h.anios || undefined })
  });

  J({
    id: 'jubilacion-porcentaje', titulo: 'Porcentaje de pensión por años cotizados', corto: 'De los 15 años al 100 %, y lo que gana cada año más.',
    desc: 'Qué porcentaje de la base reguladora te corresponde en 2027 según tus años cotizados y cuánto suma cotizar un año más.',
    fuentes: [F.lgss],
    campos: [num('anos', 'Años cotizados', 30, 'años'), num('mes', 'y meses', 0, 'meses'), num('mas', 'Si cotizas más, años extra', 3, 'años'), din('base', 'Base reguladora mensual', 1700)],
    calcular(v) {
      const m = meses(v), a = porcentaje(m), b = porcentaje(m + entero(v.mas) * 12);
      return salida('Porcentaje de tu base', a, [['Con los años extra', b, 'pct'], v.base > 0 && ['Pensión calculada ahora', v.base * a / 100], v.base > 0 && ['Con los años extra', v.base * b / 100], m < 444 && ['Te falta para el 100 %', edadTxt(444 - m), 'texto']],
        [a ? 'Los primeros 15 años dan el 50 %. Desde ahí, cada mes suma un 0,19 % hasta casi 36 años y un 0,18 % los últimos 16 meses.' : `Con ${edadTxt(m)} todavía no hay derecho a pensión contributiva: faltan ${edadTxt(180 - m)}.`, 'El 100 % se alcanza con 37 años cotizados.'], { f: 'pct' });
    },
    claves: [/anos cotizados|porcentaje.*pension/], desdeTexto: h => ({ anos: h.anios || undefined })
  });

  J({
    id: 'subida-pension', prioridad: 6, titulo: 'Subida de las pensiones 2027', corto: 'Tu pensión nueva con el 3,5 % y las mínimas.',
    desc: 'Calcula tu pensión de 2027 con la subida del 3,5 % y compara con la pensión mínima y la máxima.',
    fuentes: [F.subida, F.cuantias],
    campos: [din('p', 'Tu pensión bruta mensual en 2026', 1300), op('clase', 'Tipo de pensión', 'jub', [['jub', 'Jubilación desde los 65 años'], ['jub64', 'Jubilación con menos de 65'], ['viu', 'Viudedad'], ['otra', 'Otra pensión contributiva']]), op('conyuge', 'Situación', 'sola', [['sola', 'Sin cónyuge'], ['conyuge', 'Con cónyuge a cargo'], ['no', 'Con cónyuge no a cargo']])],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe tu pensión de 2026.');
      const s = Math.min(P.max, v.p * 1.035), min = v.clase === 'jub' ? P.min[v.conyuge] : v.clase === 'jub64' ? P.min65[v.conyuge] : v.clase === 'viu' ? 1019 : null, debajo = min && s < min;
      return salida('Tu pensión en 2027', s, [['Subes al mes', s - v.p], ['Subes al año (14 pagas)', (s - v.p) * 14], min && ['Pensión mínima en tu caso', min], ['Pensión máxima', P.max]],
        ['Las pensiones contributivas suben un 3,5 % desde enero. La paga de enero ya llega con la subida.', debajo ? 'Quedas por debajo de la mínima. Si tus otros ingresos son bajos, pide el complemento a mínimos.' : '', v.clase === 'viu' ? 'La mínima de viudedad que se muestra es la de 65 años o más. Es menor si eres más joven y mayor con cargas familiares.' : '']);
    },
    claves: [/sub(e|ida|en).*pension|revaloriz/, /pension.*sub/, /pension minima|pension maxima/], desdeTexto: h => ({ p: h.montos[0] })
  });

  J({
    id: 'pension-neta', titulo: 'Pensión neta: lo que te ingresan', corto: 'Tu pensión después de la retención de IRPF.',
    desc: 'Calcula la retención de IRPF de tu pensión en 2027 y lo que cobras neto cada mes.',
    fuentes: [F.ret, U.F.irpf],
    campos: [din('p', 'Pensión bruta mensual', 1600), num('edad', 'Tu edad', 68, 'años'), op('conyuge', '¿Tu cónyuge gana menos de 1.500 € al año?', 'resto', [['resto', 'No, o no tengo'], ['conyuge', 'Sí']])],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe tu pensión.');
      const r = retencion({ bruto: v.p * 14, pension: true, edad: v.edad || 0, situacion: v.conyuge });
      return salida('Pensión neta al mes', v.p * (1 - r.tipo / 100), [['Retención', r.tipo, 'pct'], ['IRPF al mes', -v.p * r.tipo / 100], ['Neto al año (14 pagas)', v.p * 14 * (1 - r.tipo / 100)], ['Sin retención hasta, al año', r.exento]],
        [r.tipo ? 'De la pensión solo se descuenta IRPF: los jubilados no cotizan a la Seguridad Social.' : 'Con esta pensión no hay retención.', 'Las pensiones por incapacidad absoluta o gran incapacidad están exentas de IRPF.', 'Navarra y el País Vasco tienen sus propias tablas.'], { barra: [['Neto', v.p * (1 - r.tipo / 100), COR.a], ['IRPF', v.p * r.tipo / 100, COR.b]] });
    },
    claves: [/pension.*(neta|irpf|retencion)|irpf.*(pension|jubilad)/], desdeTexto: h => ({ p: h.montos[0], edad: undefined })
  });

  J({
    id: 'pension-viudedad', titulo: 'Pensión de viudedad 2027', corto: '52 %, 60 % o 70 % de la base, con sus mínimas.',
    desc: 'Calcula la pensión de viudedad según tu edad, tus ingresos y tus cargas familiares, y compara con la mínima de 2027.',
    fuentes: [F.viudedad, F.cuantias, F.lgss],
    campos: [din('base', 'Base reguladora de la persona fallecida', 1600), num('edad', 'Tu edad', 67, 'años'), siNo('otra', '¿Cobras otra pensión pública o trabajas?', 'no'), siNo('cargas', '¿Tienes hijos a cargo y pocos ingresos?', 'no')],
    calcular(v) {
      if (!(v.base > 0)) return error('Escribe la base reguladora.');
      const cargas = v.cargas === 'si', p = cargas ? 70 : v.edad >= 65 && v.otra === 'no' ? 60 : 52, cal = v.base * p / 100, min = cargas ? 1434.90 : v.edad >= 65 ? 1019 : v.edad >= 60 ? 953.40 : 772.20;
      return salida('Pensión al mes, en 14 pagas', Math.min(P.max, cal), [['Porcentaje', p, 'pct'], ['Pensión mínima en tu caso', min], cal < min && ['Complemento hasta la mínima', min - cal], ['Al año', Math.min(P.max, cal) * 14]],
        [p === 52 ? 'El porcentaje general es el 52 %.' : p === 60 ? 'Desde los 65 años y sin otra pensión pública ni ingresos del trabajo sube al 60 %, si tus rentas no pasan del límite.' : 'Con cargas familiares e ingresos bajos sube al 70 %. La pensión tiene que ser tu fuente principal de ingresos.', cal < min ? 'El complemento a mínimos se pide y depende de tus otras rentas.' : '', 'Es compatible con trabajar y con tu propia jubilación, sin pasar del tope máximo entre las dos.']);
    },
    claves: [/viud/], desdeTexto: h => ({ base: h.montos[0] })
  });

  J({
    id: 'pension-orfandad', titulo: 'Pensión de orfandad', corto: 'El 20 % de la base por cada hijo, con su límite.',
    desc: 'Calcula la pensión de orfandad por hijo, sola o junto a la viudedad, con la mínima de 2027 y el límite del 100 % de la base.',
    fuentes: [F.lgss, F.cuantias],
    campos: [din('base', 'Base reguladora de la persona fallecida', 1600), num('hijos', 'Hijos con derecho', 2), op('viu', 'Pensión de viudedad', '52', [['0', 'No hay viudedad'], ['52', 'Sí, del 52 %'], ['60', 'Sí, del 60 %'], ['70', 'Sí, del 70 %']])],
    calcular(v) {
      const h = entero(v.hijos); if (!(v.base > 0 && h)) return error('Escribe la base y los hijos con derecho.');
      const w = +v.viu, tope = w === 70 ? 118 : 100, total = w ? Math.min(20 * h, tope - w) : Math.min(100, 20 * h + 52), c = total / h;
      return salida('Pensión por cada hijo, al mes', v.base * c / 100, [['Porcentaje por hijo', c, 'pct'], ['Total de orfandad', v.base * total / 100], w > 0 && ['Viudedad', v.base * w / 100], ['Mínima por beneficiario en 2027', 311.90]],
        [w ? 'Entre la viudedad y la orfandad no se puede pasar del 100 % de la base (118 % si la viudedad es del 70 %).' : 'Si no hay nadie con derecho a viudedad, los hijos se reparten también ese 52 %.', 'Se cobra hasta los 21 años, o hasta los 25 si no se trabaja o se gana menos del salario mínimo.']);
    },
    claves: [/orfandad|huerfan/], desdeTexto: h => ({ base: h.montos[0], hijos: h.hijos || undefined })
  });

  J({
    id: 'incapacidad-permanente', titulo: 'Pensión por incapacidad permanente', corto: 'Total, absoluta o gran incapacidad.',
    desc: 'Calcula la pensión por incapacidad permanente total (55 % o 75 %), absoluta (100 %) o gran incapacidad en 2027.',
    fuentes: [F.lgss, F.cuantias],
    campos: [op('grado', 'Grado', 'total', [['parcial', 'Parcial (pago único)'], ['total', 'Total para tu profesión'], ['absoluta', 'Absoluta'], ['gran', 'Gran incapacidad']]), din('base', 'Base reguladora mensual', 1500), num('edad', 'Tu edad', 56, 'años'), siNo('trabaja', '¿Trabajas en otra cosa?'), din('ult', 'Última base de cotización', 1800, 'Solo cuenta para la gran incapacidad.')],
    calcular(v) {
      if (!(v.base > 0)) return error('Escribe tu base reguladora.');
      if (v.grado === 'parcial') return salida('Pago único', v.base * 24, [['Mensualidades', 24, 'entero']], 'La incapacidad parcial se paga de una vez, con 24 mensualidades de la base, y puedes seguir trabajando.');
      const cual = v.edad >= 55 && v.trabaja === 'no', p = v.grado === 'total' ? (cual ? 75 : 55) : 100, comp = v.grado === 'gran' ? Math.max((1500.3 * 0.45) + (v.ult || 0) * 0.3, v.base * 0.45) : 0, pen = Math.min(P.max, v.base * p / 100);
      return salida('Pensión al mes, en 14 pagas', pen + comp, [['Porcentaje de la base', p, 'pct'], comp > 0 && ['Complemento para la persona que te cuida', comp], ['Al año', (pen + comp) * 14]],
        [v.grado === 'total' ? (cual ? 'Desde los 55 años y sin trabajar, la total sube del 55 % al 75 %.' : 'La total es el 55 % de la base. Puedes trabajar en una profesión distinta.') : 'Esta pensión está exenta de IRPF.', 'Si viene de una enfermedad común, la base se reduce cuando faltan años cotizados.']);
    },
    claves: [/incapacidad permanente|invalidez|incapacidad (total|absoluta)/], desdeTexto: h => ({ base: h.montos[0] })
  });

  J({
    id: 'pension-no-contributiva', titulo: 'Pensión no contributiva 2027', corto: 'Si no has cotizado 15 años y tienes pocos ingresos.',
    desc: 'Calcula la pensión no contributiva de jubilación o invalidez en 2027 según tus ingresos y con cuántas personas vives.',
    fuentes: [F.cuantias, F.lgss],
    campos: [din('ingresos', 'Tus ingresos al año', 0), num('personas', 'Personas que vivís en casa', 1), siNo('padres', '¿Vives con tus padres o hijos?'), din('casa', 'Ingresos al año de todos en casa', 0), siNo('grave', '¿Discapacidad del 75 % o más y necesitas ayuda?')],
    calcular(v) {
      const T = P.pnc, per = Math.max(1, entero(v.personas)), lim = (T + 0.7 * T * (per - 1)) * (v.padres === 'si' && per > 1 ? 2.5 : 1), casa = Math.max(v.casa || 0, v.ingresos || 0), extra = v.grave === 'si' ? T / 2 : 0;
      if ((v.ingresos || 0) >= T + extra || (per > 1 && casa >= lim)) return salida('Pensión no contributiva', 0, [['Límite de ingresos propios', T + extra], per > 1 && ['Límite de ingresos en casa', lim]], 'Con estos ingresos se pasa del límite y no hay derecho.');
      let a = T - Math.max(0, (v.ingresos || 0) - 0.35 * T); if (per > 1) a = Math.min(a, lim - casa); a = Math.max(0.25 * T, a) + extra;
      return salida('Cobras al mes, en 14 pagas', a / 14, [['Al año', a], ['Cuantía íntegra', T / 14], ['Límite de ingresos en casa', lim], extra > 0 && ['Complemento del 50 %', extra / 14]],
        ['La de jubilación se pide desde los 65 años, con 10 años de residencia en España. La de invalidez, de 18 a 65 años con una discapacidad del 65 % o más.', 'Nunca es menor del 25 % de la cuantía íntegra. Puedes tener otros ingresos de hasta un 35 % de esa cuantía sin que te la bajen.', 'La tramita tu comunidad autónoma.']);
    },
    claves: [/no contributiva/, /\bpnc\b/], desdeTexto: h => ({ ingresos: h.montos[0] })
  });

  J({
    id: 'brecha-genero-pension', titulo: 'Complemento de brecha de género', corto: '38,20 € al mes por hijo, hasta cuatro.',
    desc: 'Calcula el complemento de pensión para la reducción de la brecha de género en 2027: importe por hijo y total al año.',
    fuentes: [F.cuantias, F.lgss],
    campos: [num('hijos', 'Hijos que has tenido', 2), din('p', 'Tu pensión contributiva al mes', 1100)],
    calcular(v) {
      const h = Math.min(4, entero(v.hijos)), t = h * P.brecha;
      return salida('Complemento al mes', t, [['Al año, en 14 pagas', t * 14], v.p > 0 && ['Tu pensión con el complemento', v.p + t], v.p > 0 && ['Aumento', t / v.p * 100, 'pct']],
        ['Se cobra con una pensión de jubilación, incapacidad permanente o viudedad que empezó desde el 4 de febrero de 2021.', 'Lo cobra uno de los dos progenitores. Desde la sentencia europea de 2025, los hombres pueden reclamarlo sin tener que demostrar que su carrera se vio perjudicada.', 'No cuenta para el tope de la pensión máxima ni para el complemento a mínimos.']);
    },
    claves: [/brecha/, /complemento.*hijos?/], desdeTexto: h => ({ hijos: h.hijos || undefined })
  });

  J({
    id: 'ahorro-jubilacion', titulo: 'Cuánto ahorrar para la jubilación', corto: 'Lo que tienes que guardar cada mes para completar tu pensión.',
    desc: 'Calcula cuánto ahorrar al mes para completar tu pensión pública, teniendo en cuenta la rentabilidad y la inflación.',
    fuentes: [{ t: 'Banco de España: portal del cliente bancario', url: 'https://clientebancario.bde.es/' }],
    campos: [num('edad', 'Tu edad', 40, 'años'), num('retiro', 'Edad a la que te jubilas', 67, 'años'), din('extra', 'Dinero extra que quieres al mes, en euros de hoy', 500), num('vida', 'Años que quieres que dure', 20, 'años'), din('tengo', 'Ahorro que ya tienes', 10000), pct('rent', 'Rentabilidad anual', 4), pct('ipc', 'Inflación anual', 2)],
    calcular(v) {
      const a = v.retiro - v.edad; if (!(a > 0 && v.extra > 0 && v.vida > 0)) return error('Revisa las edades y la cantidad.');
      const i = Math.pow((1 + v.rent / 100) / (1 + v.ipc / 100), 1 / 12) - 1, N = v.vida * 12, k = a * 12, meta = U.capital(v.extra, i, N), t = (v.tengo || 0) * Math.pow(1 + i, k), falta = Math.max(0, meta - t), m = i ? falta * i / (Math.pow(1 + i, k) - 1) : falta / k;
      return salida('Ahorra al mes', m, [['Capital que necesitas, en euros de hoy', meta], ['Lo que ya tienes valdrá', t], ['Meses de ahorro', k, 'entero'], ['Total aportado', m * k]],
        ['Todo está en euros de hoy. Sube tu aportación cada año con la inflación para que la cuenta se cumpla.', 'La rentabilidad no está garantizada: prueba también con una más baja.']);
    },
    claves: [/ahorr.*jubil/], desdeTexto: h => ({ extra: h.montos[0], edad: h.anios || undefined })
  });
  U.P = P;
})();
