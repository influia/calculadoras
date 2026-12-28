/* España: impuestos. La Renta que se declara en 2027 es la de 2026; las normas de ventas, alquiler y retenciones son las de 2027.
   Las escalas autonómicas están en es-comunidades-datos.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.es.util, Z = C.zonas.es;
  const { $f, n, D, boe, porTramos, reduccionTrabajo, minimo, entero, leerFecha, dias, mesesEntre, fecha, salida, error, din, num, pct, op, dt, siNo, COR } = U;
  const I = d => U.R(Object.assign({ cat: 'impuestos' }, d));
  const F = {
    irpf: U.F.irpf, ret: U.F.ret,
    escalas: { t: 'Hacienda: tributación autonómica 2026', url: 'https://www.hacienda.gob.es/es-ES/Areas%20Tematicas/Financiacion%20Autonomica/Paginas/Tributacion%20Autonomica.aspx' },
    iva: { t: 'Ley 37/1992 del IVA (BOE)', url: boe('BOE-A-1992-28740') },
    isd: { t: 'Ley 29/1987 de Sucesiones y Donaciones (BOE)', url: boe('BOE-A-1987-28141') },
    haciendas: { t: 'Ley de Haciendas Locales, art. 107 (BOE)', url: boe('BOE-A-2004-4214') },
    plusvalia: { t: 'Coeficientes de plusvalía desde diciembre de 2026', url: 'https://guiafiscal.es/actualidad/coeficientes-plusvalia-diciembre-2026/' },
    vivienda: { t: 'RDL 29/2026: medidas fiscales de vivienda', url: 'https://fiscaly.com/rdl-29-2026-todas-las-medidas-fiscales-de-vivienda-y-sus-fechas/' },
    matri: { t: 'Impuesto de matriculación por comunidad', url: 'https://guiafiscal.es/actualidad/mapa-impuesto-matriculacion-2026/' },
    iiee: { t: 'Ley 38/1992 de Impuestos Especiales (BOE)', url: boe('BOE-A-1992-28741') },
    mecenazgo: { t: 'Ley 49/2002 de mecenazgo (BOE)', url: boe('BOE-A-2002-25039') },
    lgt: { t: 'Ley 58/2003 General Tributaria (BOE)', url: boe('BOE-A-2003-23186') },
    itp: { t: 'Hacienda: tributos cedidos a las comunidades', url: 'https://www.hacienda.gob.es/es-ES/Areas%20Tematicas/Financiacion%20Autonomica/Paginas/Tributacion%20Autonomica.aspx' }
  };
  const ESTATAL = [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [300000, 22.5], [Infinity, 24.5]];
  const conEscala = c => !!c.irpf;
  const COMUNIDAD = () => ({ id: 'comunidad', label: 'Comunidad donde vives', tipo: 'opciones', valor: Z.elegida(conEscala), opciones: Z.opciones(conEscala) });
  const VARIAS = () => ({ id: 'comunidad', label: 'Comunidad', tipo: 'opciones', valor: Z.elegida(), opciones: Z.opciones() });
  const recordar = v => C.guardar('comunidad', v.comunidad);
  const ss26 = b => { const s = D.ss26, m = b / 12; return (Math.min(m, s.max) * s.tipo + porTramos(Math.max(0, m - s.max) / s.max, s.solidaridad) * s.max) * 12; };
  /* Cuota de IRPF por una base general: parte estatal y autonómica */
  function cuotas(base, min, c) {
    const e = Math.max(0, Z.tramos(base, ESTATAL) - Z.tramos(min, ESTATAL)), a = Math.max(0, Z.tramos(base, c.irpf) - Z.tramos(min, c.irpf)), k = 1 - (c.deduccion || 0) / 100;
    return { estatal: e * k, auto: a * k, total: (e + a) * k };
  }
  const marginal = (b, c) => { const t = e => e.find(x => b <= x[0])[1]; return (t(ESTATAL) + t(c.irpf)) * (1 - (c.deduccion || 0) / 100); };
  /* Renta 2026 de un asalariado */
  function renta(o, c) {
    const ss = ss26(o.bruto), previo = Math.max(0, o.bruto - ss), red = Math.max(0, reduccionTrabajo(previo)), base = Math.max(0, previo - 2000 - red + (o.otras || 0) - (o.reducciones || 0)), m = minimo(o), q = cuotas(base, m.personal + m.hijos, c);
    const smi = (o.otras || 0) <= 6500 && o.bruto > 0 ? Math.max(0, o.bruto <= 17094 ? 590.89 : 590.89 - 0.2 * (o.bruto - 17094)) : 0;
    return { ss, red, base, min: m.personal + m.hijos, q, smi: Math.min(q.total, smi), cuota: Math.max(0, q.total - smi) };
  }
  Object.assign(U, { renta, cuotas, marginal, ESTATAL, COMUNIDAD, recordar });
  const notaMinimo = 'Se usan los mínimos personales y familiares estatales. Algunas comunidades, como Madrid, Andalucía, Galicia o la Comunidad Valenciana, tienen los suyos algo más altos, y casi todas tienen deducciones propias.';
  const bruto = h => h.montos[0] ? (h.montos[0] < 9000 && h.montos[0] > 300 ? h.montos[0] * 14 : h.montos[0]) : undefined;

  I({
    id: 'renta-2026', prioridad: -4, titulo: 'Calculadora de la Renta 2026', corto: '¿Te sale a pagar o a devolver? Con la escala de tu comunidad.',
    desc: 'Simula tu declaración de la Renta 2026, que se presenta en 2027: cuota de IRPF con la escala de tu comunidad y resultado a pagar o a devolver.',
    fuentes: [F.irpf, F.escalas],
    campos: [COMUNIDAD(), din('bruto', 'Salario bruto de 2026', 26000), din('ret', 'IRPF que te han retenido en el año', 3700, 'Está en el certificado de retenciones de tu empresa.'), num('hijos', 'Hijos menores de 25 años', 0), num('menores3', 'De ellos, menores de 3 años', 0), siNo('mitad', '¿Te los repartes con el otro progenitor?', 'si'), num('edad', 'Tu edad', 40, 'años'), din('otras', 'Otros ingresos netos (alquileres, actividades)', 0), din('ded', 'Deducciones que te corresponden', 0)],
    calcular(v) {
      recordar(v); const c = Z.por[v.comunidad]; if (!(v.bruto > 0 || v.otras > 0)) return error('Escribe tus ingresos de 2026.');
      const r = renta({ bruto: v.bruto || 0, otras: v.otras, hijos: v.hijos, menores3: v.menores3, mitad: v.mitad === 'si', edad: v.edad }, c), cuota = Math.max(0, r.cuota - (v.ded || 0)), d = cuota - (v.ret || 0), ing = (v.bruto || 0) + (v.otras || 0);
      return salida(d >= 0 ? 'Te sale a pagar' : 'Te sale a devolver', Math.abs(d), [['IRPF que te corresponde', cuota], ['Retenido durante el año', v.ret || 0], ['Base liquidable', r.base], ['Mínimo personal y familiar', r.min], ['Parte estatal', r.q.estatal], ['Parte autonómica', r.q.auto], r.smi > 0 && ['Deducción para sueldos bajos', -r.smi], ['Tipo medio sobre tus ingresos', cuota / ing * 100, 'pct'], ['Tipo por el siguiente euro', marginal(r.base, c), 'pct']],
        [d >= 0 ? 'Pagas porque te retuvieron menos de lo que toca. Puedes fraccionarlo en dos plazos: 60 % y 40 %.' : 'Te devuelven porque te retuvieron de más.', (v.bruto || 0) <= 22000 && !v.otras ? 'Con un solo pagador y hasta 22.000 € no estás obligado a declarar, pero te interesa si sale a devolver.' : '', c.deduccion ? 'Por vivir en ' + c.nombre + ' se deduce el 60 % de la cuota.' : '', notaMinimo],
        { barra: [['Parte estatal', r.q.estatal, COR.b], ['Parte autonómica', r.q.auto, COR.d]] });
    },
    claves: [/\brenta\b/, /irpf/, /declaracion/, /hacienda/], desdeTexto: h => ({ bruto: bruto(h), hijos: h.hijos || undefined })
  });

  I({
    id: 'irpf-por-comunidad', prioridad: 2, titulo: 'IRPF por comunidad autónoma', corto: 'El mismo sueldo, en las 15 comunidades de régimen común.',
    desc: 'Compara cuánto IRPF se paga por el mismo sueldo en cada comunidad autónoma, con las escalas de 2026 y una clasificación completa.',
    fuentes: [F.escalas, F.irpf],
    campos: [COMUNIDAD(), din('bruto', 'Salario bruto anual', 35000), num('hijos', 'Hijos', 0)],
    calcular(v) {
      recordar(v); if (!(v.bruto > 0)) return error('Escribe tu salario.');
      const o = { bruto: v.bruto, hijos: v.hijos, mitad: true }, t = Z.lista.filter(conEscala).map(c => ({ id: c.id, l: c.nombre, v: renta(o, c).cuota, url: 'es/' + c.id + '/index.html' })).sort((a, b) => a.v - b.v), yo = t.find(x => x.id === v.comunidad), comun = t.filter(x => !Z.por[x.id].ciudad), pos = comun.findIndex(x => x.id === v.comunidad) + 1;
      return salida(`IRPF al año ${Z.por[v.comunidad].en}`, yo.v, [['Donde menos se paga: ' + comun[0].l, comun[0].v], ['Donde más: ' + comun[comun.length - 1].l, comun[comun.length - 1].v], ['Diferencia', comun[comun.length - 1].v - comun[0].v], pos > 0 && ['Tu comunidad, de menos a más', `${pos}.ª de ${comun.length}`, 'texto']],
        ['Cada comunidad decide la mitad de los tramos del IRPF. La otra mitad es igual en toda España.', 'Ceuta y Melilla deducen el 60 % de la cuota. Navarra y el País Vasco no aparecen porque tienen un impuesto propio.', notaMinimo],
        { ranking: { titulo: 'IRPF al año por este sueldo', filas: t, actual: v.comunidad, nota: 'Solo el efecto de las escalas de 2026, sin deducciones autonómicas.' } });
    },
    claves: [/comunidad(?! de (vecin|propiet))|irpf.*\ben (andalucia|aragon|asturias|baleares|canarias|cantabria|castilla|cataluna|valencia|extremadura|galicia|madrid|murcia|la rioja)/, /donde.*menos impuestos/], desdeTexto: h => ({ bruto: bruto(h) })
  });

  const VASCO = [[18080, 23], [36160, 28], [54240, 35], [77450, 40], [107260, 45], [142960, 46], [208390, 47], [Infinity, 49]];
  const NAVARRA = [[4458, 13], [10030, 22], [21175, 25], [35663, 28], [51266, 36.5], [66869, 41.5], [89159, 44], [139310, 47], [195034, 49], [334344, 50.5], [Infinity, 52]];
  I({
    id: 'irpf-navarra-pais-vasco', titulo: 'IRPF en Navarra y el País Vasco', corto: 'Las escalas forales de 2026, con la deducción por hijos.',
    desc: 'Calcula la cuota de IRPF de 2026 en Navarra, Álava, Bizkaia o Gipuzkoa a partir de tu base liquidable general.',
    fuentes: [{ t: 'Hacienda Foral de Navarra', url: 'https://hacienda.navarra.es/' }, { t: 'Diputación Foral de Bizkaia: renta', url: 'https://www.bizkaia.eus/es/renta' }],
    campos: [op('zona', 'Territorio', 'bizkaia', [['navarra', 'Navarra'], ['alava', 'Álava'], ['bizkaia', 'Bizkaia'], ['gipuzkoa', 'Gipuzkoa']]), din('base', 'Base liquidable general', 28000, 'Está en tu última declaración. Es tu sueldo menos cotizaciones, bonificaciones y reducciones.'), num('hijos', 'Hijos', 0), siNo('mitad', '¿Te los repartes con el otro progenitor?', 'si')],
    calcular(v) {
      if (!(v.base > 0)) return error('Escribe tu base liquidable general.');
      const nav = v.zona === 'navarra', q = Z.tramos(v.base, nav ? NAVARRA : VASCO), t = nav ? [483, 512, 732, 981, 1111, 1286] : v.zona === 'alava' ? [734.8, 909.7, 1532.3, 1811.7, 2366.1] : [682, 844, 1421, 1680, 2195], h = entero(v.hijos);
      let hijos = 0; for (let i = 0; i < h; i++) hijos += t[Math.min(i, t.length - 1)]; hijos *= v.mitad === 'si' ? 0.5 : 1;
      const fijo = nav ? 1084 : 1615, c = Math.max(0, q - fijo - hijos), m = (nav ? NAVARRA : VASCO).find(x => v.base <= x[0])[1];
      return salida('Cuota de IRPF', c, [['Cuota según la escala', q], [nav ? 'Mínimo personal' : 'Minoración de cuota', -fijo], hijos > 0 && ['Deducción por hijos', -hijos], ['Tipo medio sobre la base', c / v.base * 100, 'pct'], ['Tipo por el siguiente euro', m, 'pct']],
        [nav ? 'Navarra resta además una deducción por trabajo de entre 400 y 1.400 € que no está incluida.' : 'Los tres territorios vascos comparten la escala y se diferencian en algunas deducciones.', 'No incluye las rentas del ahorro ni las deducciones por vivienda, alquiler o edad.']);
    },
    claves: [/navarra|euskadi|pais vasco|bizkaia|vizcaya|gipuzkoa|guipuzcoa|alava/], desdeTexto: h => ({ base: h.montos[0] })
  });

  I({
    id: 'minimos-familiares', titulo: 'Mínimo personal y familiar del IRPF', corto: 'La parte de tu renta que no paga por ti, tus hijos y tus mayores.',
    desc: 'Calcula tu mínimo personal y familiar por edad, hijos, ascendientes y discapacidad, y cuánto te ahorra en el IRPF.',
    fuentes: [F.irpf],
    campos: [num('edad', 'Tu edad', 42, 'años'), num('hijos', 'Hijos menores de 25 años', 2), num('menores3', 'De ellos, menores de 3 años', 0), siNo('mitad', '¿Te los repartes con el otro progenitor?', 'si'), num('mayores', 'Padres o abuelos a tu cargo, de 65 a 74 años', 0), num('mayores75', 'Padres o abuelos a tu cargo, de 75 o más', 0), op('disc', 'Tu discapacidad', '0', [['0', 'No tengo'], ['3000', 'Del 33 % al 64 %'], ['9000', 'Del 65 % o más']])],
    calcular(v) {
      const m = minimo({ edad: v.edad, hijos: v.hijos, menores3: v.menores3, mitad: v.mitad === 'si' }), asc = entero(v.mayores) * 1150 + entero(v.mayores75) * 2550, t = m.personal + m.hijos + asc + +v.disc;
      return salida('Mínimo personal y familiar', t, [['Por ti', m.personal], m.hijos > 0 && ['Por tus hijos', m.hijos], asc > 0 && ['Por tus mayores', asc], +v.disc > 0 && ['Por discapacidad', +v.disc], ['Te ahorra de IRPF, como máximo', porTramos(t, D.escala)]],
        ['Este dinero sí entra en la base, pero su impuesto se resta de la cuota. Por eso ahorra lo mismo a quien gana mucho que a quien gana poco.', 'Los hijos cuentan si viven contigo y no ganan más de 8.000 € al año.']);
    },
    claves: [/minimo (personal|familiar)/], desdeTexto: h => ({ hijos: h.hijos || undefined })
  });

  const ahorro = b => porTramos(Math.max(0, b), D.ahorro);
  I({
    id: 'irpf-ahorro', titulo: 'Impuestos por intereses, dividendos y ventas', corto: 'La escala del ahorro: del 19 % al 30 %.',
    desc: 'Calcula el IRPF de la base del ahorro: intereses, dividendos y ganancias de acciones, fondos o criptomonedas, compensando pérdidas.',
    fuentes: [F.irpf],
    campos: [din('int', 'Intereses y dividendos', 800), din('gan', 'Ganancias por ventas (acciones, fondos, criptomonedas)', 3000), din('per', 'Pérdidas por ventas', 500), din('ret', 'Retención que ya te han hecho', 152)],
    calcular(v) {
      const g = (v.gan || 0) - (v.per || 0), int = v.int || 0, comp = g < 0 ? Math.min(-g, int * 0.25) : 0, base = Math.max(0, int - comp) + Math.max(0, g), q = ahorro(base), pend = g < 0 ? -g - comp : 0;
      return salida('Impuesto', q, [['Base del ahorro', base], ['Ya retenido', v.ret || 0], [q >= (v.ret || 0) ? 'Te queda por pagar' : 'Te devuelven', Math.abs(q - (v.ret || 0))], base > 0 && ['Tipo medio', q / base * 100, 'pct'], pend > 0 && ['Pérdidas para los próximos 4 años', pend]],
        ['Paga el 19 % hasta 6.000 €, el 21 % hasta 50.000 €, el 23 % hasta 200.000 €, el 27 % hasta 300.000 € y el 30 % desde ahí.', g < 0 ? 'Las pérdidas se pueden restar de los intereses y dividendos con un límite del 25 %.' : 'Las pérdidas se restan de las ganancias del mismo año.', 'Si vendes con pérdidas y recompras antes de dos meses, esa pérdida no se puede restar todavía.']);
    },
    claves: [/dividendo|cripto|bitcoin|acciones|plusvalias?(?!.*(municipal|piso|casa|vivienda))/, /interes(es)?.*(impuesto|hacienda)/], desdeTexto: h => ({ gan: h.montos[0], int: h.montos[0] ? 0 : undefined, per: h.montos[0] ? 0 : undefined, ret: h.montos[0] ? 0 : undefined })
  });

  I({
    id: 'venta-vivienda-irpf', titulo: 'Impuestos al vender una vivienda', corto: 'Lo que pagas de IRPF y cuándo no pagas nada.',
    desc: 'Calcula la ganancia y el IRPF al vender un piso, con la exención por reinversión en vivienda habitual y la de mayores de 65 años.',
    fuentes: [F.irpf],
    campos: [din('compra', 'Precio de compra', 150000), din('gc', 'Gastos e impuestos de la compra', 14000), din('venta', 'Precio de venta', 230000), din('gv', 'Gastos de la venta (agencia, plusvalía municipal)', 9000), siNo('hab', '¿Era tu vivienda habitual?', 'si'), num('edad', 'Tu edad', 45, 'años'), din('hip', 'Hipoteca pendiente que cancelas', 40000), din('reinv', 'Dinero que reinviertes en otra vivienda habitual', 0)],
    calcular(v) {
      if (!(v.venta > 0 && v.compra >= 0)) return error('Escribe los precios de compra y de venta.');
      const tv = v.venta - (v.gv || 0), g = tv - v.compra - (v.gc || 0), hab = v.hab === 'si';
      if (g <= 0) return salida('IRPF por la venta', 0, [['Pérdida', g]], 'Has vendido con pérdida, así que no pagas. Puedes restarla de otras ganancias de los próximos cuatro años.');
      const neto = Math.max(1, tv - (v.hip || 0)), k = hab && v.edad >= 65 ? 1 : hab ? Math.min(1, (v.reinv || 0) / neto) : 0, base = g * (1 - k), q = ahorro(base);
      return salida('IRPF por la venta', q, [['Ganancia', g], ['Parte exenta', g * k], ['Ganancia que paga', base], ['Te quedan limpios', tv - (v.hip || 0) - q], hab && v.edad < 65 && ['Para no pagar nada, reinvierte', neto]],
        [k === 1 && v.edad >= 65 ? 'A partir de los 65 años, vender tu vivienda habitual no paga IRPF.' : hab ? 'Si reinviertes en otra vivienda habitual en dos años, no pagas por la parte que reinviertes.' : v.edad >= 65 ? 'No es tu vivienda habitual, pero puedes no pagar si metes el dinero en una renta vitalicia, hasta 240.000 €, en seis meses.' : 'Al no ser tu vivienda habitual, paga toda la ganancia.', 'Aparte está la plusvalía municipal, que cobra el ayuntamiento.', 'Si la compraste antes de 1995 puede haber una reducción que aquí no se calcula.']);
    },
    claves: [/vend(er|o|i).*(piso|casa|vivienda)/, /venta.*(piso|casa|vivienda)/], desdeTexto: h => ({ venta: h.montos[0], compra: h.montos[1] })
  });

  const COEFS = [0.16, 0.16, 0.17, 0.17, 0.19, 0.21, 0.23, 0.24, 0.25, 0.22, 0.18, 0.14, 0.12, 0.11, 0.11, 0.11, 0.11, 0.13, 0.20, 0.30];
  I({
    id: 'plusvalia-municipal', titulo: 'Calculadora de plusvalía municipal', corto: 'Con los coeficientes que rigen desde diciembre de 2026.',
    desc: 'Calcula la plusvalía municipal por los dos métodos, el objetivo y el real, con los coeficientes máximos vigentes desde el 1 de diciembre de 2026.',
    fuentes: [F.plusvalia, F.haciendas],
    campos: [din('suelo', 'Valor catastral del suelo', 45000, 'Está en el recibo del IBI.'), din('total', 'Valor catastral total', 90000), dt('compra', 'Fecha de compra', '2014-06-15'), dt('venta', 'Fecha de venta', '2027-01-20'), din('pc', 'Precio de compra', 140000), din('pv', 'Precio de venta', 190000), pct('tipo', 'Tipo de tu ayuntamiento', 29, 'El máximo es el 30 %. En Madrid es el 29 % y en Barcelona, el 30 %.')],
    calcular(v) {
      const a = leerFecha(v.compra), b = leerFecha(v.venta); if (!a || !b || b < a || !(v.suelo > 0)) return error('Revisa las fechas y el valor del suelo.');
      const m = mesesEntre(a, b), y = Math.floor(m / 12), k = y < 1 ? 0.17 * m / 12 : COEFS[Math.min(20, y) - 1], bo = v.suelo * k, g = (v.pv || 0) - (v.pc || 0), br = Math.max(0, g) * v.suelo / Math.max(v.suelo, v.total || v.suelo), base = g <= 0 ? 0 : Math.min(bo, br), t = Math.min(30, v.tipo || 0) / 100;
      return salida('Plusvalía municipal', base * t, [['Años completos', y, 'entero'], ['Coeficiente máximo', k, 'num'], ['Método objetivo', bo * t], ['Método real', br * t], ['Ganancia entre compra y venta', g]],
        [g <= 0 ? 'Si vendes sin ganancia no se paga, pero hay que comunicarlo al ayuntamiento con las escrituras.' : bo <= br ? 'Te conviene el método objetivo: valor del suelo por el coeficiente.' : 'Te conviene el método real: tu ganancia, en la parte que corresponde al suelo.', 'Tu ayuntamiento puede usar coeficientes más bajos. Hay 30 días hábiles para declararla si vendes y seis meses si heredas.']);
    },
    claves: [/plusvalia municipal|plusvalia.*(piso|casa|vivienda)|\bplusvalia\b/], desdeTexto: h => ({ pv: h.montos[0], pc: h.montos[1] })
  });

  I({
    id: 'iva', prioridad: -2, titulo: 'Calculadora de IVA', corto: 'Añade o quita el 21 %, el 10 % o el 4 %.',
    desc: 'Suma el IVA a un precio o sácalo de un total con el 21 %, el 10 % o el 4 %, y mira qué tipo lleva cada producto.',
    fuentes: [F.iva],
    campos: [op('modo', 'Quiero', 'sumar', [['sumar', 'Añadir el IVA'], ['quitar', 'Quitar el IVA de un total']]), din('imp', 'Importe', 100), op('tipo', 'Tipo de IVA', '21', [['21', '21 % general'], ['10', '10 % reducido'], ['4', '4 % superreducido']])],
    calcular(v) {
      if (!(v.imp >= 0)) return error('Escribe el importe.');
      const t = +v.tipo / 100, b = v.modo === 'sumar' ? v.imp : v.imp / (1 + t), i = b * t;
      return salida(v.modo === 'sumar' ? 'Total con IVA' : 'Precio sin IVA', v.modo === 'sumar' ? b + i : b, [['Base', b], [`IVA (${v.tipo} %)`, i], ['Total', b + i]],
        [v.modo === 'quitar' ? `Para quitar el IVA se divide entre ${n(1 + t)}. Restar el ${v.tipo} % al total da un resultado equivocado.` : '', { 21: 'El 21 % se aplica a casi todo: ropa, tecnología, servicios profesionales, luz.', 10: 'El 10 % se aplica a la hostelería, los alimentos en general, el transporte y la vivienda nueva.', 4: 'El 4 % se aplica al pan, la leche, los huevos, la fruta, la verdura, el aceite de oliva, los libros y las medicinas.' }[v.tipo], 'En Canarias se aplica el IGIC, y en Ceuta y Melilla, el IPSI.'], { barra: [['Base', b, COR.a], ['IVA', i, COR.b]] });
    },
    claves: [/\biva\b/], desdeTexto: h => ({ imp: h.montos[0], tipo: [21, 10, 4].includes(h.pct) ? String(h.pct) : undefined, modo: /sin iva|quitar|sacar|restar/.test(h.texto) ? 'quitar' : undefined })
  });

  I({
    id: 'recargo-equivalencia', titulo: 'Recargo de equivalencia', corto: 'Para tiendas de autónomos: lo que pagas al proveedor.',
    desc: 'Calcula el recargo de equivalencia del 5,2 %, 1,4 % o 0,5 % que paga un comercio minorista a sus proveedores, además del IVA.',
    fuentes: [F.iva],
    campos: [din('b', 'Compra sin IVA', 1000), op('tipo', 'Tipo de IVA', '21', [['21', '21 % (recargo del 5,2 %)'], ['10', '10 % (recargo del 1,4 %)'], ['4', '4 % (recargo del 0,5 %)']]), din('venta', 'Lo vendes por, con IVA', 1900)],
    calcular(v) {
      const t = +v.tipo, r = { 21: 5.2, 10: 1.4, 4: 0.5 }[t], b = v.b || 0, i = b * t / 100, q = b * r / 100, c = b + i + q, dif = v.venta / (1 + t / 100) * t / 100 - i;
      return salida('Pagas al proveedor', c, [['Base', b], [`IVA (${t} %)`, i], [`Recargo (${n(r)} %)`, q], v.venta > 0 && ['Te queda de la venta', v.venta - c], v.venta > 0 && ['IVA que ingresarías sin este régimen', dif]],
        ['A cambio del recargo, no presentas declaraciones de IVA por estas ventas: el IVA que cobras es tuyo y el que pagas no se recupera.', 'Es obligatorio para autónomos que venden al por menor sin transformar los productos. Las sociedades no pueden usarlo.']);
    },
    claves: [/recargo de equivalencia|equivalencia/], desdeTexto: h => ({ b: h.montos[0] })
  });

  const DEPR = [100, 84, 67, 56, 47, 39, 34, 28, 24, 19, 17, 13, 10];
  I({
    id: 'coche-segunda-mano', titulo: 'Impuesto al comprar un coche de segunda mano', corto: 'El ITP de tu comunidad y la tasa de Tráfico.',
    desc: 'Calcula el impuesto de transmisiones de un coche usado entre particulares en cada comunidad, con la depreciación de Hacienda y la tasa de la DGT.',
    fuentes: [F.itp, { t: 'DGT: tasas', url: 'https://sede.dgt.gob.es/es/otros-tramites/pago-de-tasas/' }],
    campos: [VARIAS(), din('precio', 'Precio que pagas', 7000), din('nuevo', 'Valor del modelo nuevo en las tablas de Hacienda', 21000, 'Es el valor oficial sin depreciar. Si no lo sabes, déjalo en 0.'), num('anos', 'Años del coche', 8, 'años'), siNo('potente', '¿Más de 15 caballos fiscales?')],
    calcular(v) {
      recordar(v); if (!(v.precio > 0)) return error('Escribe el precio.');
      const c = Z.por[v.comunidad], y = entero(v.anos), tab = (v.nuevo || 0) * DEPR[Math.min(12, y)] / 100, b = Math.max(v.precio, tab), t = v.potente === 'si' && c.coche.potente ? c.coche.potente : c.coche.t, q = b * t / 100;
      const filas = Z.lista.map(x => ({ id: x.id, l: x.nombre, v: b * x.coche.t / 100, url: 'es/' + x.id + '/index.html' })).sort((a, d) => a.v - d.v);
      return salida('Impuesto', q, [['Tipo', t, 'pct'], ['Valor sobre el que se calcula', b], v.nuevo > 0 && ['Valor en las tablas de Hacienda', tab], ['Tasa de cambio de titular (DGT)', 55.70], ['Total de impuestos y tasas', q + 55.70], ['Coste total', v.precio + q + 55.70]],
        [b > v.precio ? 'El precio está por debajo de las tablas de Hacienda. Se paga por el valor de las tablas.' : 'Se paga por el precio, porque es mayor que el valor de las tablas.', c.coche.viejo ? c.nombre + ': ' + c.coche.viejo : '', 'Lo paga quien compra, en 30 días hábiles. Si compras en un concesionario no hay ITP, porque el precio ya lleva IVA.'],
        { ranking: { titulo: 'El mismo coche en cada comunidad', filas, actual: v.comunidad, nota: 'Con el tipo general, sin cuotas fijas para coches antiguos.' } });
    },
    claves: [/coche.*(segunda mano|usado|impuesto|itp)/, /cambio de (titular|nombre)/], desdeTexto: h => ({ precio: h.montos[0], nuevo: h.montos[0] ? 0 : undefined })
  });

  I({
    id: 'impuesto-matriculacion', titulo: 'Impuesto de matriculación', corto: 'Según el CO₂ del coche nuevo y dónde lo matriculas.',
    desc: 'Calcula el impuesto de matriculación de un coche nuevo o importado según sus emisiones de CO₂ y la comunidad.',
    fuentes: [F.matri, F.iiee],
    campos: [din('precio', 'Precio sin IVA', 25000), num('co2', 'Emisiones de CO₂ (WLTP)', 135, 'g/km'), op('zona', 'Lo matriculas en', 'general', [['general', 'Comunidad con el tipo estatal'], ['16.9', 'Andalucía'], ['16', 'Asturias, Baleares, Cataluña o C. Valenciana'], ['15.9', 'Región de Murcia'], ['15', 'Cantabria'], ['canarias', 'Canarias'], ['ceuta', 'Ceuta o Melilla']]), siNo('num', '¿Familia numerosa?', 'no', 'Coches de 5 a 9 plazas: la base se reduce a la mitad, y con más de 5 hijos puede haber exención.')],
    calcular(v) {
      if (!(v.precio > 0)) return error('Escribe el precio sin IVA.');
      const g = v.co2 || 0, i = g <= 120 ? 0 : g < 160 ? 1 : g < 200 ? 2 : 3, est = [0, 4.75, 9.75, 14.75][i], z = v.zona;
      const t = z === 'ceuta' ? 0 : z === 'canarias' ? Math.max(0, est - 1) : z !== 'general' && i === 3 ? +z : est, b = v.precio * (v.num === 'si' ? 0.5 : 1), q = b * t / 100;
      return salida('Impuesto de matriculación', q, [['Tipo', t, 'pct'], ['Base', b], z !== 'canarias' && z !== 'ceuta' && ['IVA (21 %)', v.precio * 0.21], ['Precio final aproximado', v.precio * (z === 'canarias' || z === 'ceuta' ? 1 : 1.21) + q]],
        [i === 0 ? 'Hasta 120 g/km el tipo es cero en toda España.' : 'Los tramos son 0 % hasta 120 g/km, 4,75 % hasta 160, 9,75 % hasta 200 y 14,75 % desde 200.', i === 2 && !['general', 'canarias', 'ceuta'].includes(z) ? 'Tu comunidad puede tener también un tipo propio en este tramo: compruébalo.' : '', 'Los concesionarios suelen anunciar el precio con este impuesto incluido.']);
    },
    claves: [/matricul/], desdeTexto: h => ({ precio: h.montos[0] })
  });

  I({
    id: 'impuesto-sucesiones', titulo: 'Calculadora del impuesto de sucesiones', corto: 'Herencias de hijos, cónyuge y padres en cada comunidad.',
    desc: 'Calcula el impuesto de sucesiones en tu comunidad autónoma por la herencia de un padre, un hijo o tu cónyuge, y compáralo con el resto.',
    fuentes: [F.isd, F.escalas],
    campos: [Object.assign(VARIAS(), { label: 'Comunidad donde vivía la persona fallecida' }), op('quien', 'Heredas como', 'hijo', [['hijo', 'Hijo o nieto'], ['conyuge', 'Cónyuge o pareja registrada'], ['padre', 'Padre o madre']]), din('valor', 'Valor de lo que heredas tú', 300000, 'Tu parte, ya restadas las deudas.'), num('edad', 'Tu edad', 45, 'años'), din('patrimonio', 'Patrimonio que ya tenías', 0)],
    calcular(v) {
      recordar(v); if (!(v.valor > 0)) return error('Escribe el valor de lo que heredas.');
      const c = Z.por[v.comunidad], r = Z.herencia(c, v); if (!r) return error('En Cataluña, los menores de 21 años tienen una tabla propia que todavía no calculamos.');
      const filas = Z.lista.map(x => ({ x, r: Z.herencia(x, v) })).filter(y => y.r).map(y => ({ id: y.x.id, l: y.x.nombre, v: y.r.pagar, url: 'es/' + y.x.id + '/index.html' })).sort((a, b) => a.v - b.v);
      return salida('Impuesto a pagar', r.pagar, [r.reduccion > 0 && ['Reducción por parentesco', Math.min(r.reduccion, v.valor)], ['Cuota antes de bonificar', r.cuota], r.bonif > 0 && ['Bonificación', r.bonif, 'pct'], ['Porcentaje de lo heredado', r.pagar / v.valor * 100, 'pct'], ['Te quedan', v.valor - r.pagar]],
        [r.pagar < 1 ? `Con estos datos no pagarías nada ${c.en}, pero hay que presentar la declaración igual.` : r.pagar / v.valor < 0.01 ? `${c.nombre} bonifica casi todo el impuesto a la familia directa.` : '', c.isd.nota || '', 'Se aplican las normas de la comunidad donde la persona fallecida vivió más días en los últimos cinco años. El plazo es de seis meses.', 'No incluye las reducciones por vivienda habitual, empresa familiar, seguros o discapacidad, que pueden bajar la cifra.'],
        { ranking: { titulo: 'La misma herencia en cada comunidad', filas, actual: v.comunidad } });
    },
    claves: [/herencia|heredar|heredo|sucesion/], desdeTexto: h => ({ valor: h.montos[0], quien: h.conyuge ? 'conyuge' : undefined })
  });

  const BONIF_OTROS = [['0', 'Ninguna o no lo sé'], ['50', '50 %'], ['25', '25 %'], ['99.9', '99,9 % (Canarias, tíos, sobrinos y hermanos)']];
  I({
    id: 'herencia-hermanos-sobrinos', prioridad: 1, titulo: 'Impuesto de una herencia de hermanos, tíos o amigos', corto: 'La familia menos cercana paga mucho más.',
    desc: 'Calcula el impuesto de sucesiones cuando heredas de un hermano, un tío o alguien que no es de tu familia, con la tarifa estatal.',
    fuentes: [F.isd],
    campos: [op('grupo', 'Heredas de', '3', [['3', 'Hermano, tío o suegro'], ['4', 'Primo, pareja no registrada o amigo']]), din('valor', 'Valor de lo que heredas', 60000), din('patrimonio', 'Patrimonio que ya tenías', 0), op('bonif', 'Bonificación de tu comunidad', '0', BONIF_OTROS, 'Madrid bonifica el 50 % entre hermanos y el 50 % a sobrinos por consanguinidad. La Comunidad Valenciana, el 25 %.')],
    calcular(v) {
      if (!(v.valor > 0)) return error('Escribe el valor de lo que heredas.');
      const g3 = v.grupo === '3', red = g3 ? 7993.46 : 0, u = [402678.11, 2007380.43, 4020770.98].filter(x => (v.patrimonio || 0) > x).length, k = (g3 ? [1.5882, 1.6676, 1.7471, 1.9059] : [2, 2.1, 2.2, 2.4])[u], q = Z.tramos(Math.max(0, v.valor - red), Z.TARIFAS.est) * k, p = q * (1 - +v.bonif / 100);
      return salida('Impuesto a pagar', p, [['Reducción', red], ['Cuota según la tarifa', q / k], ['Coeficiente multiplicador', k, 'num'], +v.bonif > 0 && ['Bonificación', +v.bonif, 'pct'], ['Porcentaje de lo heredado', p / v.valor * 100, 'pct'], ['Te quedan', v.valor - p]],
        ['A la familia no directa se le multiplica la cuota: por 1,59 a hermanos, tíos y sobrinos, y por 2 al resto.', 'Usa la tarifa estatal. Andalucía, Asturias, Cataluña, Galicia, Navarra, el País Vasco y otras tienen tarifa propia, así que ahí el resultado es solo una referencia.']);
    },
    claves: [/(herencia|heredar|heredo).*(herman|tio|tia|sobrin|amig|prim)/], desdeTexto: h => ({ valor: h.montos[0] })
  });

  I({
    id: 'deduccion-alquiler', titulo: 'Deducción por alquiler en la Renta', corto: 'La nueva deducción estatal del 10 % para inquilinos.',
    desc: 'Calcula la deducción estatal del 10 % por el alquiler de tu vivienda habitual según tu base imponible, con un máximo de 1.163 €.',
    fuentes: [F.vivienda, F.irpf],
    campos: [din('alq', 'Alquiler al mes', 750), num('meses', 'Meses pagados en el año', 12), din('base', 'Tu base imponible', 21000, 'Aproximadamente, tu sueldo bruto menos la Seguridad Social y 2.000 €.')],
    calcular(v) {
      const pag = (v.alq || 0) * Math.min(12, v.meses || 0), b = v.base || 0, max = b <= 23007.20 ? 11630 : b >= 33007.20 ? 0 : 11630 * (33007.20 - b) / 10000, q = Math.min(pag, max);
      return salida('Te deduces', q * 0.1, [['Pagado en el año', pag], ['Base máxima según tus ingresos', max], ['Equivale a', v.alq > 0 ? q * 0.1 / v.alq : 0, 'num', 'meses de alquiler']],
        [b >= 33007.20 ? 'Con una base de 33.007,20 € o más ya no hay deducción estatal.' : b > 23007.20 ? 'Por encima de 23.007,20 € la deducción va bajando hasta desaparecer en 33.007,20 €.' : 'Por tus ingresos te corresponde completa.', 'Muchas comunidades tienen además su propia deducción por alquiler, sobre todo para jóvenes. Se pueden sumar.', 'No puedes deducir más de lo que te sale de cuota.']);
    },
    claves: [/deduc.*alquiler|alquiler.*(renta|deduc|desgrav|hacienda)|inquilin/], desdeTexto: h => ({ alq: h.montos[0], base: h.montos[1] })
  });

  I({
    id: 'alquiler-propietario-irpf', prioridad: -1, titulo: 'IRPF del propietario que alquila', corto: 'Con las reducciones nuevas según cuánto sube la renta.',
    desc: 'Calcula cuánto tributa un piso alquilado: ingresos, gastos, amortización y la reducción que toca según la fecha del contrato y la subida de renta.',
    fuentes: [F.vivienda, F.irpf],
    campos: [din('renta', 'Alquiler que cobras al año', 10800), din('gastos', 'Gastos del año (comunidad, IBI, seguro, intereses, reparaciones)', 2600), din('valor', 'Valor de compra de la construcción, sin el suelo', 90000), op('red', 'Contrato', '50', [['60', 'Firmado antes del 26 de mayo de 2023: 60 %'], ['50', 'General: 50 %'], ['70', 'Primer alquiler a jóvenes en zona tensionada: 70 %'], ['90', 'Zona tensionada con rebaja de más del 5 %: 90 %'], ['40', 'Desde diciembre de 2026, con subida de hasta el 5 %: 40 %'], ['30', 'Desde diciembre de 2026, con subida de hasta el 10 %: 30 %'], ['15', 'Desde diciembre de 2026, con subida de más del 20 %: 15 %'], ['0', 'No es vivienda habitual del inquilino: 0 %']]), pct('marg', 'Tu tipo marginal de IRPF', 30, 'El tipo por el siguiente euro: lo ves en la calculadora de la Renta.')],
    calcular(v) {
      const am = (v.valor || 0) * 0.03, neto = (v.renta || 0) - (v.gastos || 0) - am, r = neto > 0 ? neto * +v.red / 100 : 0, b = neto - r, q = Math.max(0, b) * (v.marg || 0) / 100;
      return salida('IRPF por el alquiler', q, [['Ingresos', v.renta || 0], ['Gastos', -(v.gastos || 0)], ['Amortización (3 % de la construcción)', -am], ['Rendimiento neto', neto], ['Reducción', -r], ['Suma a tu renta', b], ['Te queda al año', (v.renta || 0) - (v.gastos || 0) - q]],
        [neto < 0 ? 'Tienes pérdida. Baja tus otras rentas, y los intereses y reparaciones que no quepan se guardan para los cuatro años siguientes.' : 'La reducción se aplica al beneficio, no al alquiler cobrado.', 'Desde el 1 de diciembre de 2026 la reducción de los contratos nuevos depende de cuánto sube la renta respecto del contrato anterior.', 'La amortización no es dinero que gastes: es un descuento por el desgaste del edificio.']);
    },
    claves: [/(alquilo|alquilar).*(mi|un) piso|casero|propietario|arrendador/], desdeTexto: h => ({ renta: h.montos[0] && h.montos[0] < 4000 ? h.montos[0] * 12 : h.montos[0] })
  });

  const IMPUTA = [[100000, 1.1], [500000, 1.5], [1000000, 2], [Infinity, 3]];
  I({
    id: 'segunda-vivienda-irpf', titulo: 'Segunda vivienda vacía: lo que suma a tu Renta', corto: 'La imputación de rentas, con los tramos de 2027.',
    desc: 'Calcula cuánto pagas de IRPF por tener una segunda vivienda sin alquilar, con el 1,1 % o 2 % de 2026 y los tramos nuevos de 2027.',
    fuentes: [F.vivienda, F.irpf],
    campos: [din('cat', 'Valor catastral', 70000), num('dias', 'Días vacía o a tu disposición', 365, 'días'), pct('parte', 'Tu parte de la vivienda', 100), siNo('rev', '¿Valor catastral revisado en los últimos 10 años?'), pct('marg', 'Tu tipo marginal de IRPF', 30)],
    calcular(v) {
      const k = Math.min(1, (v.dias || 0) / 365) * (v.parte || 0) / 100, i27 = Z.tramos(v.cat || 0, IMPUTA) * k, i26 = (v.cat || 0) * (v.rev === 'si' ? 1.1 : 2) / 100 * k, m = (v.marg || 0) / 100;
      return salida('IRPF por la vivienda en 2027', i27 * m, [['Renta que se suma en 2027', i27], ['IRPF en la Renta de 2026', i26 * m], ['Renta que se suma en 2026', i26], ['Diferencia', (i27 - i26) * m]],
        ['Hacienda supone que una vivienda vacía te da una renta, aunque no cobres nada. No se aplica a tu vivienda habitual, a las plazas de garaje unidas a ella ni a los solares.', 'Desde 2027 el porcentaje depende del valor catastral: 1,1 % hasta 100.000 €, 1,5 % hasta 500.000 €, 2 % hasta un millón y 3 % desde ahí.']);
    },
    claves: [/segunda (vivienda|residencia)|imputacion|piso vacio|casa vacia/], desdeTexto: h => ({ cat: h.montos[0] })
  });

  I({
    id: 'plan-pensiones-ahorro', titulo: 'Cuánto ahorro de impuestos con un plan de pensiones', corto: 'Lo que baja tu Renta por cada euro aportado.',
    desc: 'Calcula cuánto te devuelve Hacienda por aportar a un plan de pensiones, con los límites de 1.500 € y del plan de empresa.',
    fuentes: [F.irpf],
    campos: [Object.assign(COMUNIDAD(), {}), din('bruto', 'Salario bruto anual', 36000), din('ap', 'Aportación a tu plan individual', 1500), din('emp', 'Aportación a un plan de empresa (tú y la empresa)', 0)],
    calcular(v) {
      recordar(v); if (!(v.bruto > 0)) return error('Escribe tu salario.');
      const c = Z.por[v.comunidad], ind = Math.min(1500, v.ap || 0), emp = Math.min(8500 + 1500 - ind, v.emp || 0), a = renta({ bruto: v.bruto }, c), t = Math.min(ind + emp, 0.3 * Math.max(0, v.bruto - a.ss)), b = renta({ bruto: v.bruto, reducciones: t }, c), s = a.cuota - b.cuota;
      return salida('Ahorras en la Renta', s, [['Aportación que reduce', t], ['Porcentaje que recuperas', t ? s / t * 100 : 0, 'pct'], ['Tu coste real', t - s], (v.ap || 0) > 1500 && ['Aportado de más, sin ventaja ahora', v.ap - 1500]],
        ['El límite del plan individual es de 1.500 € al año. Con un plan de empresa se llega hasta 10.000 €.', 'No es un regalo: cuando lo rescates pagarás IRPF por todo lo que saques, como si fuera salario. Compensa si al jubilarte pagas un tipo menor.']);
    },
    claves: [/plan de pensiones/], desdeTexto: h => ({ ap: h.montos[0], bruto: h.montos[1] })
  });

  I({
    id: 'deduccion-maternidad', titulo: 'Deducción por maternidad', corto: 'Hasta 1.200 € por hijo menor de 3 años, y 1.000 por guardería.',
    desc: 'Calcula la deducción por maternidad y la de guardería según los meses, y cuánto es si pides el cobro de 100 € al mes.',
    fuentes: [F.irpf],
    campos: [num('hijos', 'Hijos menores de 3 años', 1), num('meses', 'Meses del año con derecho', 12), din('guarde', 'Guardería autorizada pagada en el año', 1800), num('mg', 'Meses completos de guardería', 10)],
    calcular(v) {
      const h = entero(v.hijos), m = Math.min(12, entero(v.meses)), a = h * m * 100, g = h ? Math.min(v.guarde || 0, 1000 / 12 * Math.min(12, entero(v.mg)) * h) : 0;
      return salida('Deducción del año', a + g, [['Por maternidad', a], ['Por guardería', g], ['Si pides el cobro mensual', h * 100]],
        ['Es para madres que trabajan, cobran el paro o llevan al menos 30 días cotizados desde el parto. Se cobra aunque la Renta salga a cero.', 'Puedes pedir los 100 € al mes por adelantado con el modelo 140. La parte de guardería se cobra en la Renta.']);
    },
    claves: [/deduccion.*(maternidad|guarderia)|guarderia/], desdeTexto: h => ({ hijos: h.hijos || undefined })
  });

  I({
    id: 'deduccion-donativos', titulo: 'Deducción por donativos', corto: 'Recuperas el 80 % de los primeros 250 €.',
    desc: 'Calcula cuánto recuperas en la Renta por donar a una ONG: 80 % hasta 250 €, 40 % del resto o 45 % si donas desde hace años.',
    fuentes: [F.mecenazgo],
    campos: [din('don', 'Donado en el año', 300), siNo('rec', '¿Donaste a la misma entidad igual o más los dos años anteriores?'), din('base', 'Tu base liquidable', 24000)],
    calcular(v) {
      const d = Math.min(v.don || 0, 0.1 * (v.base || 0)), q = Math.min(d, 250) * 0.8 + Math.max(0, d - 250) * (v.rec === 'si' ? 0.45 : 0.4);
      return salida('Te deduces', q, [['Tu donación te cuesta', (v.don || 0) - q], ['Porcentaje que recuperas', v.don ? q / v.don * 100 : 0, 'pct'], ['Límite (10 % de tu base)', 0.1 * (v.base || 0)]],
        ['Vale para entidades acogidas a la ley de mecenazgo, como la mayoría de las ONG. Tienen que comunicar tu donación a Hacienda con tu NIF.', 'Las cuotas a partidos políticos y sindicatos siguen otras reglas.']);
    },
    claves: [/dona(r|tivo|cion a)|\bong\b/], desdeTexto: h => ({ don: h.montos[0] })
  });

  I({
    id: 'recargo-fuera-de-plazo', titulo: 'Recargo por presentar un impuesto tarde', corto: 'Un 1 % más otro 1 % por cada mes completo de retraso.',
    desc: 'Calcula el recargo por presentar una declaración fuera de plazo sin que Hacienda te avise, con la reducción del 25 %.',
    fuentes: [F.lgt],
    campos: [din('cuota', 'Cantidad a ingresar', 800), dt('plazo', 'Último día del plazo', '2026-10-20'), dt('pago', 'Día en que lo presentas y pagas', '2027-01-10')],
    calcular(v) {
      const a = leerFecha(v.plazo), b = leerFecha(v.pago); if (!a || !b || !(v.cuota > 0)) return error('Revisa la cantidad y las fechas.');
      if (b <= a) return salida('Recargo', 0, [], 'Estás dentro de plazo.');
      const m = mesesEntre(a, b), p = m >= 12 ? 15 : 1 + m, r = v.cuota * p / 100, d = m >= 12 ? dias(a, b) - 365 : 0, i = v.cuota * D.demoraTributaria / 100 * Math.max(0, d) / 365;
      return salida('Recargo con la reducción', r * 0.75 + i, [['Recargo', p, 'pct'], ['Recargo sin reducción', r], ['Reducción del 25 %', -r * 0.25], i > 0 && ['Intereses de demora', i], ['Total a pagar', v.cuota + r * 0.75 + i]],
        ['El recargo es del 1 % más otro 1 % por cada mes completo de retraso. Desde 12 meses es del 15 % con intereses.', 'La reducción del 25 % se mantiene si pagas todo en plazo.', 'Si Hacienda te avisa antes de que presentes, ya no hay recargo sino sanción, desde el 50 %.']);
    },
    claves: [/recargo|fuera de plazo|declaracion tarde/], desdeTexto: h => ({ cuota: h.montos[0] })
  });
})();
