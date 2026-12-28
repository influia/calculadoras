/* España: vivienda, coche, fechas y ayudas sociales. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.es.util, Z = C.zonas.es;
  const { $f, n, D, boe, porTramos, entero, leerFecha, mas, masMeses, dias, fecha, mesesEntre, anosMeses, cuota, recordar, salida, error, din, num, pct, op, dt, siNo, COR } = U;
  const H = d => U.R(Object.assign({ cat: 'hogar' }, d));
  const F = {
    itp: { t: 'Hacienda: tributos cedidos a las comunidades', url: 'https://www.hacienda.gob.es/es-ES/Areas%20Tematicas/Financiacion%20Autonomica/Paginas/Tributacion%20Autonomica.aspx' },
    not: { t: 'RD 1426/1989: arancel de los notarios (BOE)', url: boe('BOE-A-1989-28111') },
    reg: { t: 'RD 1427/1989: arancel de los registradores (BOE)', url: boe('BOE-A-1989-28112') },
    lau: { t: 'Ley de Arrendamientos Urbanos (BOE)', url: boe('BOE-A-1994-26003') },
    irav: { t: 'Subida del alquiler: IPC, IRAV y tope del 2 %', url: 'https://www.gadeasesores.com/subida-alquiler-ipc-2027/' },
    bde: { t: 'Banco de España: portal del cliente bancario', url: 'https://clientebancario.bde.es/' },
    hl: { t: 'Ley de Haciendas Locales (BOE)', url: boe('BOE-A-2004-4214') },
    ph: { t: 'Ley de Propiedad Horizontal (BOE)', url: boe('BOE-A-1960-10906') },
    traf: { t: 'Ley de Tráfico, anexo IV (BOE)', url: boe('BOE-A-2015-11722') },
    cnmc: { t: 'CNMC: comparador de ofertas de energía', url: 'https://comparador.cnmc.gob.es/' },
    idae: { t: 'IDAE: consumo de los vehículos', url: 'https://coches.idae.es/' },
    et: U.F.et,
    lpac: { t: 'Ley 39/2015 del Procedimiento Administrativo (BOE)', url: boe('BOE-A-2015-10565') },
    fest: { t: 'Festivos de 2027 por comunidad', url: 'https://www.vozpopuli.com/espana/calendario-laboral-2027-todos-los-festivos-y-puentes-por-comunidades-autonomas.html' },
    cc: { t: 'Código Civil (BOE)', url: boe('BOE-A-1889-4763') },
    imv: { t: 'Ley 19/2021 del ingreso mínimo vital (BOE)', url: boe('BOE-A-2021-21007') },
    pnc: { t: 'Pensiones no contributivas de 2027', url: 'https://gclex.es/pensiones-minimas-2027/' },
    bono: { t: 'Bono social: descuentos hasta enero de 2027', url: 'https://www.fedma.es/2026/12/el-bono-social-electrico-mantiene-los-descuentos-de-hasta-el-575-hasta-el-31-de-enero-de-2027/' },
    rdBono: { t: 'RD 897/2017 del consumidor vulnerable (BOE)', url: boe('BOE-A-2017-11505') },
    ajg: { t: 'Ley 1/1996 de asistencia jurídica gratuita (BOE)', url: boe('BOE-A-1996-750') }
  };
  const VARIAS = f => ({ id: 'comunidad', label: 'Comunidad', tipo: 'opciones', valor: Z.elegida(f), opciones: Z.opciones(f) });

  /* Aranceles sin IVA, ya con la rebaja del 5 % */
  const NOT = [[6010.12, 0], [30050.61, 0.0045], [60101.21, 0.0015], [150253.03, 0.001], [601012.10, 0.0005], [6010121.04, 0.0003]];
  const REG = [[6010.12, 0], [30050.61, 0.00175], [60101.21, 0.00125], [150253.03, 0.00075], [601012.10, 0.0003], [Infinity, 0.0002]];
  const notaria = v => (90.151816 + porTramos(v, NOT)) * 0.95, registro = v => Math.min(2181.67, 24.040484 + porTramos(v, REG)) * 0.95;
  U.notaria = notaria; U.registro = registro;

  H({
    id: 'gastos-compra-vivienda', prioridad: 7, titulo: 'Gastos de comprar una vivienda', corto: 'Impuestos, notaría, registro y gestoría en tu comunidad.',
    desc: 'Calcula todos los gastos de comprar un piso nuevo o de segunda mano en tu comunidad: ITP o IVA y AJD, notaría, registro y gestoría.',
    fuentes: [F.itp, F.not, F.reg],
    campos: [VARIAS(), din('p', 'Precio de la vivienda', 200000), op('t', 'La vivienda es', 'usada', [['usada', 'De segunda mano'], ['nueva', 'Nueva']]), din('ges', 'Gestoría', 350), din('tas', 'Tasación (si pides hipoteca)', 350), din('aho', 'Ahorros que tienes', 60000)],
    calcular(v) {
      recordar(v); if (!(v.p > 0)) return error('Escribe el precio.');
      const c = Z.por[v.comunidad], nueva = v.t === 'nueva', r = Z.compra(c, v.p, nueva); if (!r) return error(`En ${c.nombre} la vivienda nueva paga IPSI, y no hemos podido confirmar el tipo vigente.`);
      /* La factura del notario lleva copias y folios: en torno a la mitad más que el arancel */
      const no = notaria(v.p) * 1.6 * 1.21, re = registro(v.p) * 1.3 * 1.21, g = r.impuesto + no + re + (v.ges || 0) + (v.tas || 0);
      return salida('Gastos totales', g, [...(nueva ? [[c.impuesto === 'IGIC' ? 'IGIC (7 %)' : 'IVA (10 %)', r.iva], [`Actos jurídicos documentados (${n(r.tipoAjd)} %)`, r.ajd]] : [[`Impuesto de transmisiones (${n(r.tipo)} %)`, r.impuesto]]), ['Notaría, aproximado', no], ['Registro, aproximado', re], ['Gestoría y tasación', (v.ges || 0) + (v.tas || 0)], ['Porcentaje del precio', g / v.p * 100, 'pct'], ['Precio con gastos', v.p + g], ['Ahorros para comprar con hipoteca del 80 %', v.p * 0.2 + g], v.aho > 0 && [v.aho >= v.p * 0.2 + g ? 'Te sobran' : 'Te faltan', Math.abs(v.aho - v.p * 0.2 - g)]],
        ['Se usa el tipo general. Si es tu vivienda habitual, eres joven o familia numerosa, puedes pagar mucho menos: mira la página de tu comunidad.', 'Desde 2019 el banco paga la notaría, el registro y el impuesto de la hipoteca. Tú pagas los de la compra y la tasación.', 'El impuesto se calcula sobre el valor de referencia del Catastro si es mayor que el precio.'],
        { barra: [['Impuestos', r.impuesto, COR.b], ['Notaría y registro', no + re, COR.c], ['Gestoría y tasación', (v.ges || 0) + (v.tas || 0), COR.d]] });
    },
    claves: [/gastos.*(comprar|compra)|comprar.*(piso|casa|vivienda)|\bitp\b/], desdeTexto: h => ({ p: h.montos[0] })
  });

  H({
    id: 'notaria-registro', titulo: 'Notaría y registro: cuánto cuestan', corto: 'El arancel oficial según el precio de la escritura.',
    desc: 'Calcula el arancel oficial de notaría y registro de la propiedad para una compraventa o la cancelación de una hipoteca.',
    fuentes: [F.not, F.reg],
    campos: [op('t', 'Operación', 'compra', [['compra', 'Compraventa'], ['cancel', 'Cancelar la hipoteca en el registro']]), din('v', 'Precio o capital de la hipoteca', 180000)],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribe el importe.');
      const can = v.t === 'cancel', b = can ? v.v * 0.1 : v.v, no = notaria(b) * (can ? 1 : 1), re = registro(b), s = no + re;
      return salida('Arancel, con IVA', s * 1.21, [['Notaría', no], ['Registro', re], ['IVA (21 %)', s * 0.21], ['Con copias, folios y asientos, cuenta con', s * 1.21 * 1.5]],
        [can ? 'Para cancelar, el cálculo se hace sobre el 10 % del capital. El banco te da gratis el certificado de deuda cero.' : 'Los precios los fija el Estado: son los mismos en cualquier notaría. La factura sube con las copias y los folios.', 'Hacer tú el trámite en el registro te ahorra la gestoría.']);
    },
    claves: [/notari|registro de la propiedad|escritura/], desdeTexto: h => ({ v: h.montos[0], t: /cancel/.test(h.texto) ? 'cancel' : undefined })
  });

  H({
    id: 'alquilar-o-comprar', titulo: '¿Alquilar o comprar?', corto: 'Lo que tendrías en cada caso al cabo de los años.',
    desc: 'Compara alquilar y comprar una vivienda contando hipoteca, gastos, subida de precios y lo que rinde tu ahorro si no compras.',
    fuentes: [F.bde],
    campos: [din('p', 'Precio de la vivienda', 220000), din('alq', 'Alquiler de una parecida, al mes', 950), din('ent', 'Ahorros para la entrada y los gastos', 66000), pct('gas', 'Impuestos y gastos de la compra', 10), pct('tin', 'Interés de la hipoteca', 3), num('plazo', 'Plazo de la hipoteca', 30, 'años'), pct('man', 'IBI, comunidad y arreglos al año', 1.2, 'Sobre el precio.'), pct('sub', 'Subida anual de la vivienda', 2), pct('sa', 'Subida anual del alquiler', 2), pct('r', 'Rentabilidad de tus ahorros', 3), num('anos', 'Años que vivirás ahí', 10, 'años')],
    calcular(v) {
      const g = v.p * (v.gas || 0) / 100, hip = Math.max(0, v.p + g - (v.ent || 0)), k = v.plazo * 12, i = v.tin / 1200, q = cuota(hip, i, k), N = v.anos * 12; if (!(v.p > 0 && N > 0 && k > 0)) return error('Revisa los datos.');
      const j = Math.pow(1 + (v.r || 0) / 100, 1 / 12) - 1; let inv = v.ent || 0, extraC = 0, deuda = hip, punto = null;
      for (let m = 1; m <= Math.max(N, 480); m++) {
        const y = Math.floor((m - 1) / 12), a = v.alq * Math.pow(1 + (v.sa || 0) / 100, y), gm = v.p * (v.man || 0) / 1200 * Math.pow(1.02, y), qm = m <= k ? q : 0, dif = qm + gm - a;
        inv = inv * (1 + j) + Math.max(0, dif); extraC = extraC * (1 + j) + Math.max(0, -dif); deuda = m <= k ? Math.max(0, deuda * (1 + i) - q) : 0;
        const casa = v.p * Math.pow(1 + (v.sub || 0) / 100, m / 12) * 0.95 - deuda + extraC;
        if (punto == null && casa >= inv) punto = m;
        if (m === N) var R = { casa, inv };
      }
      const d = R.casa - R.inv;
      return salida('Te conviene más', d >= 0 ? 'Comprar' : 'Alquilar', [['Diferencia al cabo de ' + v.anos + ' años', Math.abs(d)], ['Tendrías comprando', R.casa], ['Tendrías alquilando e invirtiendo', R.inv], ['Cuota de la hipoteca', q], ['Compensa comprar si te quedas', punto ? 'más de ' + anosMeses(punto) : 'más de 40 años', 'texto']],
        ['Comprando cuenta el valor de la casa, menos lo que debes y un 5 % de gastos de venta. Alquilando cuenta tu ahorro invertido, con lo que no gastas en hipoteca.', 'El resultado depende mucho de cuánto suba la vivienda: prueba con 0 % y con 4 %.'], { f: 'texto' });
    },
    claves: [/alquilar o comprar|comprar o alquilar/], desdeTexto: h => ({ p: h.montos[0], alq: h.montos[1] })
  });

  H({
    id: 'subida-alquiler', prioridad: 6, titulo: 'Subida del alquiler: cuánto te pueden subir', corto: 'Con el tope del 2 % hasta el final de 2027.',
    desc: 'Calcula cuánto puede subir tu alquiler en 2027 según lo que diga tu contrato, con el tope del 2 %, el IRAV y el IPC.',
    fuentes: [F.irav, F.lau],
    campos: [din('alq', 'Alquiler actual al mes', 800), op('tipo', 'Qué dice tu contrato', 'ipc', [['ipc', 'Sube cada año con el IPC o un índice'], ['fijo', 'Sube un porcentaje fijo'], ['nada', 'No dice nada de subidas'], ['local', 'Es un local u oficina']]), pct('ipc', 'IPC o porcentaje del contrato', D.ipc12, 'IPC de noviembre de 2026: 4 %.'), pct('irav', 'IRAV del mes', D.irav, 'Noviembre de 2026: 2,32 %. Lo publica el INE.')],
    calcular(v) {
      if (!(v.alq > 0)) return error('Escribe el alquiler.');
      const s = v.tipo === 'nada' ? 0 : v.tipo === 'local' ? v.ipc : Math.min(v.ipc || 0, v.irav || 0, 2), a = v.alq * (1 + s / 100);
      return salida('Nuevo alquiler', a, [['Subida máxima', s, 'pct'], ['Pagas más al mes', a - v.alq], ['Pagas más al año', (a - v.alq) * 12], v.tipo !== 'local' && v.ipc > s && ['Con el IPC completo sería', v.alq * (1 + v.ipc / 100)]],
        [v.tipo === 'nada' ? 'Si el contrato, firmado desde abril de 2015, no habla de actualizar la renta, no te la pueden subir mientras dure.' : v.tipo === 'local' ? 'En locales y oficinas no hay tope: se aplica lo pactado.' : 'Entre el 8 de octubre de 2026 y el 31 de diciembre de 2027 la subida anual no puede pasar del 2 %, salvo que firméis un acuerdo nuevo.', 'Solo puede subir una vez al año y te lo tienen que avisar por escrito con un mes de antelación.', 'Al terminar el contrato y firmar otro, esta regla ya no se aplica.']);
    },
    claves: [/(sub|actualiz).*alquiler|alquiler.*(sub|actualiz)|\birav\b/], desdeTexto: h => ({ alq: h.montos[0] })
  });

  H({
    id: 'cuanto-alquiler-puedo-pagar', titulo: 'Cuánto alquiler puedo pagar', corto: 'El máximo con tu sueldo y lo que piden para entrar.',
    desc: 'Calcula el alquiler que puedes pagar según tus ingresos y todo el dinero que necesitas el primer mes: fianza, garantías y mudanza.',
    fuentes: [F.lau, F.bde],
    campos: [din('ing', 'Ingresos netos al mes en casa', 1900), pct('max', 'Parte que quieres dedicar', 30), din('sum', 'Luz, agua, internet al mes', 130), num('fia', 'Meses de fianza y garantías', 2, '', 'La ley fija un mes de fianza y permite hasta dos más de garantía.'), din('mud', 'Mudanza y compras', 500)],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      const a = v.ing * (v.max || 0) / 100;
      return salida('Alquiler máximo', a, [['Vivienda con suministros', a + (v.sum || 0)], ['Te queda para lo demás', v.ing - a - (v.sum || 0)], ['Dinero para entrar', a * (1 + (v.fia || 0)) + (v.mud || 0)], ['Suelen pedirte ingresos de', a * 3]],
        ['Muchos propietarios y seguros de impago piden que el alquiler no pase del 30 % o el 35 % de tus ingresos.', 'Los honorarios de la inmobiliaria los paga el propietario en la vivienda habitual, no tú.']);
    },
    claves: [/cuanto alquiler|pagar de alquiler/], desdeTexto: h => ({ ing: h.montos[0] })
  });

  H({
    id: 'rentabilidad-alquiler', titulo: 'Rentabilidad de un piso en alquiler', corto: 'Bruta, neta y sobre el dinero que pones.',
    desc: 'Calcula la rentabilidad bruta y neta de comprar un piso para alquilar, con gastos, meses vacíos e hipoteca.',
    fuentes: [F.bde, F.lau],
    campos: [din('p', 'Precio de compra', 130000), din('g', 'Impuestos, gastos y reforma', 18000), din('alq', 'Alquiler al mes', 750), num('vac', 'Meses vacío al año', 0.5), din('gas', 'Gastos al año (comunidad, IBI, seguro, arreglos)', 1700), din('hip', 'Hipoteca que pides', 90000), pct('tin', 'Interés', 3.2), num('plazo', 'Plazo', 25, 'años')],
    calcular(v) {
      const T = (v.p || 0) + (v.g || 0), i = v.alq * (12 - (v.vac || 0)), net = i - (v.gas || 0), q = v.hip > 0 ? cuota(v.hip, v.tin / 1200, v.plazo * 12) * 12 : 0, prop = T - (v.hip || 0); if (!(T > 0)) return error('Escribe el precio.');
      const int = (v.hip || 0) * (v.tin || 0) / 100;
      return salida('Rentabilidad neta al año', net / T * 100, [['Rentabilidad bruta', v.alq * 12 / v.p * 100, 'pct'], ['Ingresos menos gastos', net], v.hip > 0 && ['Cuotas de la hipoteca al año', q], ['Dinero que te queda al año', net - q], v.hip > 0 && prop > 0 && ['Rentabilidad sobre lo que pones', (net - int) / prop * 100, 'pct'], ['Años para recuperar la inversión', net > 0 ? T / net : 0, 'num']],
        ['Es antes de impuestos. El beneficio tributa en tu Renta con una reducción que depende del contrato.', net - q < 0 ? 'Con esta hipoteca tendrías que poner dinero cada mes.' : ''], { f: 'pct' });
    },
    claves: [/rentabilidad.*(piso|alquiler|vivienda)|invertir.*piso/], desdeTexto: h => ({ p: h.montos[0], alq: h.montos[1] })
  });

  H({
    id: 'ibi', titulo: 'Calculadora de IBI', corto: 'Valor catastral por el tipo de tu ayuntamiento.',
    desc: 'Calcula el recibo del IBI con el valor catastral y el tipo de tu municipio, y la bonificación por familia numerosa.',
    fuentes: [F.hl],
    campos: [din('v', 'Valor catastral', 85000, 'Míralo en el recibo o en la Sede del Catastro.'), pct('t', 'Tipo de tu municipio', 0.5, 'En viviendas urbanas va del 0,4 % al 1,1 %. Lo tienes en el recibo.'), pct('b', 'Bonificación', 0, 'Familia numerosa: hasta el 90 % según el municipio.'), num('pl', 'Lo pagas en', 1, 'plazos')],
    calcular(v) {
      if (!(v.v > 0 && v.t > 0)) return error('Escribe el valor catastral y el tipo.');
      const q = v.v * v.t / 100, r = q * (1 - (v.b || 0) / 100);
      return salida('IBI al año', r, [['Antes de bonificar', q], v.b > 0 && ['Bonificación', r - q], v.pl > 1 && ['Cada plazo', r / v.pl], ['Al mes', r / 12]],
        'Lo paga quien sea propietario el 1 de enero. Si vendes durante el año, podéis pactar repartirlo por días.');
    },
    claves: [/\bibi\b/], desdeTexto: h => ({ v: h.montos[0], t: h.pct || undefined })
  });

  H({
    id: 'cuota-comunidad-vecinos', titulo: 'Derrama y cuota de la comunidad de vecinos', corto: 'Tu parte según el coeficiente de tu piso.',
    desc: 'Calcula lo que te toca de una derrama o del presupuesto de la comunidad según tu coeficiente de participación.',
    fuentes: [F.ph],
    campos: [din('t', 'Coste total de la obra o presupuesto', 48000), pct('co', 'Coeficiente de tu piso', 4.2, 'Está en la escritura.'), din('sub', 'Subvenciones que recibe la comunidad', 0), num('m', 'Meses para pagarlo', 12)],
    calcular(v) {
      if (!(v.t > 0 && v.co > 0)) return error('Escribe el total y tu coeficiente.');
      const q = Math.max(0, v.t - (v.sub || 0)) * v.co / 100;
      return salida('Te toca pagar', q, [['Al mes', q / Math.max(1, v.m || 1)], ['Sin la subvención sería', v.t * v.co / 100], ['Coste que se reparte', Math.max(0, v.t - (v.sub || 0))]],
        ['La derrama la paga quien es propietario cuando se exige cada plazo, no cuando se aprobó.', 'Los estatutos o la junta pueden fijar un reparto distinto al coeficiente.']);
    },
    claves: [/derrama|comunidad de (vecinos|propietarios)/], desdeTexto: h => ({ t: h.montos[0], co: h.pct || undefined })
  });

  H({
    id: 'factura-luz', prioridad: 6, titulo: 'Calculadora de la factura de la luz', corto: 'Potencia, consumo e impuestos, línea a línea.',
    desc: 'Calcula tu factura de la luz con tu potencia, tu consumo y los precios de tu tarifa, y lo que ahorras bajando la potencia.',
    fuentes: [F.cnmc],
    campos: [num('kwh', 'Consumo del mes', 250, 'kWh'), din('pk', 'Precio de la energía por kWh', 0.15, 'Cópialo de tu factura.'), num('kw', 'Potencia contratada', 4.6, 'kW'), din('pp', 'Precio de la potencia por kW y día', 0.09, 'Suma de punta y valle.'), num('dias', 'Días facturados', 30, 'días'), din('alq', 'Alquiler del contador', 0.81), pct('ie', 'Impuesto eléctrico', 5.11, 'Copia el de tu factura: ha cambiado varias veces.'), op('iva', 'IVA de tu factura', '21', [['21', '21 %'], ['10', '10 %'], ['5', '5 %']])],
    calcular(v) {
      const e = (v.kwh || 0) * (v.pk || 0), p = (v.kw || 0) * (v.pp || 0) * (v.dias || 0), ie = (e + p) * (v.ie || 0) / 100, b = e + p + ie + (v.alq || 0), i = b * +v.iva / 100, k = (1 + (v.ie || 0) / 100) * (1 + +v.iva / 100);
      return salida('Total de la factura', b + i, [['Energía', e], ['Potencia', p], ['Impuesto eléctrico', ie], ['Alquiler del contador', v.alq || 0], ['IVA', i], v.kwh > 0 && ['Precio real por kWh, con todo', (b + i) / v.kwh], ['Bajar la potencia 1 kW ahorra al año', (v.pp || 0) * 365 * k]],
        ['Los precios de la luz cambian cada mes. Copia los de tu última factura para que el resultado sea el tuyo.', 'Con la tarifa regulada pagas más de 10 a 14 h y de 18 a 22 h entre semana, y menos por la noche y los fines de semana.'], { barra: [['Energía', e, COR.a], ['Potencia', p, COR.d], ['Impuestos y contador', ie + i + (v.alq || 0), COR.b]] });
    },
    claves: [/(factura|recibo).*luz|\bluz\b|potencia contratada/], desdeTexto: h => ({ kwh: h.montos[0] })
  });

  const APARATOS = [['1200', 'Radiador eléctrico (1.200 W)'], ['900', 'Aire acondicionado (900 W)'], ['2000', 'Horno (2.000 W)'], ['1800', 'Vitrocerámica, un fuego (1.800 W)'], ['1100', 'Lavadora, por hora (1.100 W)'], ['1500', 'Termo eléctrico (1.500 W)'], ['100', 'Televisor (100 W)'], ['200', 'Ordenador (200 W)'], ['0', 'Otro: escribo la potencia']];
  H({
    id: 'consumo-electrodomesticos', titulo: 'Cuánto gasta un electrodoméstico', corto: 'El coste al mes de la calefacción, el aire o el horno.',
    desc: 'Calcula cuánto cuesta al mes y al año usar un radiador, el aire acondicionado, el horno u otro aparato.',
    fuentes: [F.cnmc],
    campos: [op('ap', 'Aparato', '1200', APARATOS), num('w', 'Potencia, si has elegido «Otro»', 1000, 'W'), num('h', 'Horas al día', 4, 'h'), num('d', 'Días al mes', 30), din('pk', 'Precio del kWh, con impuestos', 0.2)],
    calcular(v) {
      const w = +v.ap || v.w || 0, k = w / 1000 * (v.h || 0) * (v.d || 0);
      return salida('Coste al mes', k * (v.pk || 0), [['Consumo al mes', k, 'num', 'kWh'], ['Cada hora de uso', w / 1000 * (v.pk || 0)], ['Si lo usas todo el año', k * (v.pk || 0) * 12]],
        'Los aparatos con termostato no gastan su potencia máxima todo el rato, así que el gasto real suele ser menor.');
    },
    claves: [/(gasta|consume|consumo).*(radiador|aire|horno|lavadora|termo|estufa|electrodomestico)|electrodomestico/], desdeTexto: h => ({ h: h.horas })
  });

  H({
    id: 'gasto-gasolina', titulo: 'Cuánto gasto en gasolina', corto: 'El coste de un viaje o del mes, y repartido.',
    desc: 'Calcula el coste de combustible de un viaje o de tus trayectos diarios según el consumo de tu coche, y el reparto por persona.',
    fuentes: [{ t: 'Geoportal de gasolineras', url: 'https://geoportalgasolineras.es/' }],
    campos: [num('km', 'Kilómetros', 350, 'km'), num('c', 'Consumo cada 100 km', 6.2, 'l'), din('p', 'Precio del litro', 1.5, 'Mira el de tu gasolinera.'), op('v', 'El trayecto', '1', [['1', 'Solo ida'], ['2', 'Ida y vuelta']]), din('pe', 'Peajes y aparcamiento', 0), num('n', 'Personas que lo pagáis', 1)],
    calcular(v) {
      const k = (v.km || 0) * +v.v, l = k * (v.c || 0) / 100, t = l * (v.p || 0) + (v.pe || 0);
      return salida('Coste total', t, [['Combustible', l * (v.p || 0)], ['Litros', l, 'num', 'l'], ['Por persona', t / Math.max(1, v.n || 1)], k > 0 && ['Por kilómetro', t / k], ['Kilómetros en total', k, 'num', 'km']],
        'El consumo real suele ser entre un 10 % y un 20 % mayor que el oficial. El dato bueno: llena el depósito, apunta los kilómetros y divide los litros del siguiente llenado.');
    },
    claves: [/gasolina|gasoil|diesel|combustible/], desdeTexto: h => ({ km: h.montos[0] })
  });

  H({
    id: 'coche-electrico-o-gasolina', titulo: 'Coche eléctrico o de gasolina', corto: 'A partir de cuántos años compensa el eléctrico.',
    desc: 'Compara el coste de un coche eléctrico y uno de gasolina con el precio de compra, la ayuda, la energía y el mantenimiento.',
    fuentes: [F.idae],
    campos: [din('pe', 'Precio del eléctrico', 30000), din('ay', 'Ayudas a la compra', 0), din('pg', 'Precio del de gasolina', 24000), num('km', 'Kilómetros al año', 13000, 'km'), num('ce', 'Consumo eléctrico cada 100 km', 16, 'kWh'), din('kwh', 'Precio del kWh al cargar', 0.16), num('cg', 'Consumo de gasolina cada 100 km', 6, 'l'), din('l', 'Precio del litro', 1.5), din('me', 'Mantenimiento e impuesto del eléctrico, al año', 250), din('mg', 'Mantenimiento e impuesto del de gasolina, al año', 500)],
    calcular(v) {
      const e = v.km / 100 * v.ce * v.kwh + (v.me || 0), g = v.km / 100 * v.cg * v.l + (v.mg || 0), d = (v.pe || 0) - (v.ay || 0) - (v.pg || 0), a = g - e;
      return salida(d <= 0 ? 'El eléctrico compensa' : a <= 0 ? 'El eléctrico no compensa' : 'El eléctrico compensa a los', d <= 0 ? 'desde el primer día' : a <= 0 ? 'con estos datos' : anosMeses(Math.ceil(d / a * 12)), [['Ahorro al año con el eléctrico', a], ['Gasto al año, eléctrico', e], ['Gasto al año, gasolina', g], ['Diferencia de precio', d], ['Diferencia tras 10 años', a * 10 - d]],
        ['Cargar en casa de noche es lo que hace rentable el eléctrico. En cargadores rápidos el kWh puede costar el triple.', 'No incluye seguro, reventa ni la instalación del punto de carga.'], { f: 'texto' });
    },
    claves: [/coche electrico|electrico o gasolina/], desdeTexto: h => ({ pe: h.montos[0], pg: h.montos[1] })
  });

  H({
    id: 'coste-coche', titulo: 'Cuánto cuesta tener coche', corto: 'Seguro, impuesto, averías y lo que pierde de valor.',
    desc: 'Calcula el coste real de tu coche al mes y por kilómetro: combustible, seguro, impuestos, taller y depreciación.',
    fuentes: [F.idae],
    campos: [din('v', 'Valor del coche hoy', 12000), pct('dep', 'Pierde de valor al año', 12), num('km', 'Kilómetros al año', 12000, 'km'), num('c', 'Consumo cada 100 km', 6.2, 'l'), din('l', 'Precio del litro', 1.5), din('seg', 'Seguro al año', 420), din('imp', 'Impuesto de circulación e ITV', 110), din('tal', 'Taller y neumáticos al año', 450), din('gar', 'Garaje y aparcamiento al mes', 40)],
    calcular(v) {
      const d = (v.v || 0) * (v.dep || 0) / 100, g = (v.km || 0) / 100 * (v.c || 0) * (v.l || 0), f = (v.seg || 0) + (v.imp || 0) + (v.tal || 0) + (v.gar || 0) * 12, t = d + g + f;
      return salida('Coste al mes', t / 12, [['Al año', t], ['Por kilómetro', v.km ? t / v.km : 0], ['Combustible', g], ['Lo que pierde de valor', d], ['Seguro, impuestos, taller y garaje', f]],
        'La mayoría solo cuenta la gasolina. Si haces pocos kilómetros, compáralo con el taxi, el alquiler por horas o el transporte público.', { barra: [['Combustible', g, COR.b], ['Pérdida de valor', d, COR.d], ['Fijos', f, COR.a]] });
    },
    claves: [/(cuesta|coste|mantener).*coche/], desdeTexto: h => ({ v: h.montos[0] })
  });

  /* Anexo IV de la Ley de Tráfico: velocidad a partir de la que empieza cada tramo de multa */
  const MULTAS = { 20: [21, 41, 51, 61, 71], 30: [31, 51, 61, 71, 81], 40: [41, 61, 71, 81, 91], 50: [51, 71, 81, 91, 101], 60: [61, 91, 111, 121, 131], 70: [71, 101, 121, 131, 141], 80: [81, 111, 131, 141, 151], 90: [91, 121, 141, 151, 161], 100: [101, 131, 151, 161, 171], 110: [111, 141, 161, 171, 181], 120: [121, 151, 171, 181, 191] };
  H({
    id: 'multa-velocidad', prioridad: 6, titulo: 'Multa por exceso de velocidad', corto: 'Euros, puntos y descuento según el límite.',
    desc: 'Calcula la multa y los puntos por exceso de velocidad según el límite de la vía, con el margen del radar y el pago con descuento.',
    fuentes: [F.traf],
    campos: [op('lim', 'Límite de la vía', '120', Object.keys(MULTAS).map(k => [k, k + ' km/h'])), num('v', 'Velocidad que marcó el radar', 142, 'km/h'), op('r', 'Tipo de radar', 'fijo', [['fijo', 'Fijo'], ['movil', 'Móvil'], ['ya', 'La velocidad ya está corregida (la de la multa)']])],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribe la velocidad.');
      const L = +v.lim, m = v.r === 'ya' ? 0 : v.r === 'fijo' ? 5 : 7, real = Math.floor(v.v <= 100 ? v.v - m : v.v * (1 - m / 100)), t = MULTAS[L], i = t.filter(x => real >= x).length;
      if (!i) return salida('Multa', 0, [['Velocidad corregida', real, 'entero', 'km/h'], ['Límite', L, 'entero', 'km/h']], 'Con el margen de error del radar no llegas a superar el límite.');
      const e = [100, 300, 400, 500, 600][i - 1], p = [0, 2, 4, 6, 6][i - 1], delito = real > L + (L <= 50 ? 60 : 80);
      return salida('Multa', e, [['Con pago en 20 días', e / 2], ['Puntos que pierdes', p, 'entero'], ['Velocidad corregida', real, 'entero', 'km/h'], ['Pasas del límite en', real - L, 'entero', 'km/h']],
        [delito ? 'A esta velocidad puede ser un delito, con multa penal, trabajos para la comunidad o prisión y retirada del carné. Busca un abogado.' : p ? 'Es una infracción grave o muy grave.' : 'Es una infracción grave sin pérdida de puntos.', 'Si pagas en 20 días naturales te descuentan la mitad, pero renuncias a recurrir.', m ? 'Al radar se le resta un margen de error de 5 en los fijos y 7 en los móviles: km/h hasta 100 y tanto por ciento desde ahí.' : '']);
    },
    claves: [/multa|radar|exceso de velocidad/], desdeTexto: h => ({ v: h.montos[0], lim: h.montos[1] && MULTAS[h.montos[1]] ? String(h.montos[1]) : undefined })
  });

  H({
    id: 'gastos-en-pareja', titulo: 'Repartir gastos en pareja o piso compartido', corto: 'A medias o en proporción a lo que gana cada uno.',
    desc: 'Reparte los gastos comunes en proporción al sueldo de cada persona y compara con pagar a medias.',
    fuentes: [F.bde],
    campos: [din('g', 'Gastos comunes al mes', 1500), din('a', 'Persona A: neto al mes', 2100), din('b', 'Persona B: neto al mes', 1400)],
    calcular(v) {
      const s = (v.a || 0) + (v.b || 0); if (!(s > 0 && v.g > 0)) return error('Escribe los gastos y los sueldos.');
      const a = v.g * v.a / s, b = v.g - a;
      return salida('Persona A paga', a, [['Persona B paga', b], ['Porcentaje de cada sueldo', v.g / s * 100, 'pct'], ['A medias pagaría cada persona', v.g / 2], ['A medias, A gasta de su sueldo', v.a ? v.g / 2 / v.a * 100 : 0, 'pct'], ['A medias, B gasta de su sueldo', v.b ? v.g / 2 / v.b * 100 : 0, 'pct']],
        'Repartiendo en proporción, las dos personas dedican el mismo porcentaje de su sueldo.', { barra: [['Persona A', a, COR.a], ['Persona B', b, COR.d]] });
    },
    claves: [/pareja|piso compartido|repartir gastos|a medias/], desdeTexto: h => ({ g: h.montos[0], a: h.montos[1], b: h.montos[2] })
  });

  /* ==================== FECHAS Y PLAZOS ==================== */
  const T = d => U.R(Object.assign({ cat: 'fechas' }, d));
  function pascua(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b / 4 | 0, e = b % 4, g = ((8 * b + 13) / 25) | 0, h = (19 * a + b - d - g + 15) % 30, i = c / 4 | 0, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = ((a + 11 * h + 19 * l) / 433) | 0, mes = ((h + l - 7 * m + 90) / 25) | 0, dia = (h + l - 7 * m + 33 * mes + 19) % 32; return new Date(y, mes - 1, dia); }
  const FIJOS = [[1, 1, 'Año Nuevo'], [1, 6, 'Reyes'], [5, 1, 'Día del Trabajo'], [8, 15, 'Asunción'], [10, 12, 'Fiesta Nacional'], [11, 1, 'Todos los Santos'], [12, 6, 'Día de la Constitución'], [12, 8, 'Inmaculada'], [12, 25, 'Navidad']];
  const clave = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  /* Festivos de un año: nacionales siempre; los de la comunidad solo están confirmados para 2027 */
  const festivos = (y, id) => { const m = new Map(FIJOS.map(([a, b, t]) => [y * 10000 + a * 100 + b, t])); m.set(clave(mas(pascua(y), -2)), 'Viernes Santo'); if (y === 2027 && Z.por[id]) Z.por[id].fiestas.forEach(([a, b, t]) => m.set(y * 10000 + a * 100 + b, t)); return m; };
  U.festivos = festivos;
  const cache = {}, esFestivo = (d, id) => { const k = d.getFullYear() + id; return (cache[k] = cache[k] || festivos(d.getFullYear(), id)).get(clave(d)); };
  const avisoFest = 'Los festivos autonómicos están cargados para 2027. Faltan los dos festivos locales de tu municipio.';
  const nota = id => Z.por[id].notaFiestas || '';

  T({
    id: 'dias-habiles', prioridad: 6, titulo: 'Calculadora de días hábiles', corto: 'Cuándo vence un plazo, sin sábados, domingos ni festivos.',
    desc: 'Suma días hábiles a una fecha para saber cuándo acaba un plazo de Hacienda, un recurso o un trámite, con los festivos de tu comunidad.',
    fuentes: [F.lpac, F.fest],
    campos: [VARIAS(), dt('a', 'Fecha de la notificación', '2027-01-11'), num('n', 'Días de plazo', 10, 'días'), op('t', 'Los días son', 'habiles', [['habiles', 'Hábiles (administración)'], ['naturales', 'Naturales (todos cuentan)']])],
    calcular(v) {
      recordar(v); const a = leerFecha(v.a), k = entero(v.n); if (!a || !k || k > 2000) return error('Escribe la fecha y los días de plazo.');
      const habil = d => d.getDay() % 6 !== 0 && !esFestivo(d, v.comunidad); let d = a, c = 0; const saltos = [];
      if (v.t === 'habiles') while (c < k) { d = mas(d, 1); if (habil(d)) c++; else if (d.getDay() % 6) saltos.push(d); }
      else { d = mas(a, k); while (!habil(d)) d = mas(d, 1); }
      return salida('Último día del plazo', fecha(d), [['Cae en', d.toLocaleDateString('es-ES', { weekday: 'long' }), 'texto'], ['Empieza a contar el', fecha(mas(a, 1)), 'texto'], ['Días naturales que pasan', dias(a, d), 'entero'], ['Festivos entre semana por medio', saltos.length, 'entero']],
        [v.t === 'habiles' ? 'El plazo empieza al día siguiente de la notificación. No cuentan sábados, domingos ni festivos.' : 'Cuentan todos los días. Si el último es inhábil, el plazo pasa al siguiente día hábil.', saltos.length ? 'Festivos que se saltan: ' + saltos.map(x => `${x.getDate()} de ${x.toLocaleDateString('es-ES', { month: 'long' })} (${esFestivo(x, v.comunidad)})`).join(', ') + '.' : '', avisoFest, nota(v.comunidad), 'En los juzgados tampoco cuenta agosto, salvo excepciones como los despidos.'], { f: 'texto' });
    },
    claves: [/dias? habil|plazo/], desdeTexto: h => ({ n: h.dias || undefined })
  });

  T({
    id: 'dias-laborables', titulo: 'Días laborables de 2027 en tu comunidad', corto: 'Mes a mes, con los festivos y los puentes.',
    desc: 'Cuenta los días laborables y las horas de trabajo entre dos fechas, con los festivos nacionales y autonómicos de 2027.',
    fuentes: [F.fest, F.et],
    campos: [VARIAS(), dt('a', 'Desde', '2027-01-01'), dt('b', 'Hasta', '2027-12-31'), op('s', 'Trabajas', '5', [['5', 'De lunes a viernes'], ['6', 'De lunes a sábado']]), num('h', 'Horas al día', 8, 'h'), num('l', 'Festivos locales y vacaciones (días laborables)', 24, 'días')],
    calcular(v) {
      recordar(v); const a = leerFecha(v.a), b = leerFecha(v.b); if (!a || !b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.');
      let t = 0, f = 0; const lib = []; for (let d = a; d <= b; d = mas(d, 1)) { const w = d.getDay(), lab = w !== 0 && (v.s === '6' || w !== 6), q = esFestivo(d, v.comunidad); if (lab && q) { f++; lib.push(d); } else if (lab) t++; }
      const r = Math.max(0, t - (v.l || 0));
      return salida('Días laborables', t, [['Festivos en día laborable', f, 'entero'], ['Días de trabajo tras locales y vacaciones', r, 'entero'], ['Horas de trabajo', r * (v.h || 0), 'num', 'h'], ['Días naturales', dias(a, b) + 1, 'entero']],
        [lib.length && lib.length <= 16 ? 'Festivos entre semana: ' + lib.map(x => `${x.getDate()} de ${x.toLocaleDateString('es-ES', { month: 'long' })}`).join(', ') + '.' : '', avisoFest, nota(v.comunidad)], { f: 'entero' });
    },
    claves: [/laborables|festivos|puentes?\b|calendario laboral/], desdeTexto: () => ({})
  });

  T({
    id: 'dias-entre-fechas', titulo: 'Días entre dos fechas', corto: 'En días, semanas, meses y años.',
    desc: 'Calcula cuántos días, semanas, meses y años hay entre dos fechas, o cuánto falta para un día señalado.',
    fuentes: [F.cc],
    campos: [dt('a', 'Desde', '2027-01-01'), dt('b', 'Hasta', '2027-08-01'), siNo('inc', '¿Cuentas también el último día?')],
    calcular(v) {
      let a = leerFecha(v.a), b = leerFecha(v.b); if (!a || !b) return error('Escribe las dos fechas.');
      if (b < a) [a, b] = [b, a]; const d = dias(a, b) + (v.inc === 'si' ? 1 : 0), m = mesesEntre(a, b), r = dias(masMeses(a, m), b);
      return salida('Días', d, [['Semanas', d / 7, 'num'], ['En años y meses', anosMeses(m) + (r ? ` y ${r} día${r > 1 ? 's' : ''}` : ''), 'texto'], ['Horas', d * 24, 'entero']],
        'El día inicial no se cuenta, salvo que marques lo contrario para el último. Es como cuentan los plazos en el Código Civil.', { f: 'entero' });
    },
    claves: [/dias entre|cuantos dias|cuanto falta/], desdeTexto: () => ({})
  });

  T({
    id: 'edad-exacta', titulo: 'Calculadora de edad', corto: 'Años, meses y días, y tu próximo cumpleaños.',
    desc: 'Calcula tu edad exacta en una fecha y cuándo cumples 18, 65 o 67 años.',
    fuentes: [F.cc],
    campos: [dt('n', 'Fecha de nacimiento', '1990-06-15'), dt('f', 'Edad en esta fecha', '2027-01-01'), num('c', 'Avísame cuándo cumplo', 67, 'años')],
    calcular(v) {
      const a = leerFecha(v.n), b = leerFecha(v.f); if (!a || !b || b < a) return error('Revisa las fechas.');
      const m = mesesEntre(a, b), y = Math.floor(m / 12), r = dias(masMeses(a, m), b), p = masMeses(a, (y + 1) * 12);
      return salida('Edad', y, [['Exacta', `${anosMeses(m)}${r ? ` y ${r} día${r > 1 ? 's' : ''}` : ''}`, 'texto'], ['Días vividos', dias(a, b), 'entero'], ['Faltan para tu cumpleaños', dias(b, p), 'entero', 'días'], v.c > 0 && [`Cumples ${entero(v.c)} años el`, fecha(masMeses(a, entero(v.c) * 12)), 'texto']],
        'Quien nace un 29 de febrero cumple el 28 en los años que no son bisiestos, a efectos de este cálculo.', { f: 'entero', u: 'años' });
    },
    claves: [/\bedad\b(?!.*jubil)|cuantos anos tengo/], desdeTexto: () => ({})
  });

  T({
    id: 'antiguedad-empresa', titulo: 'Antigüedad en la empresa', corto: 'Tiempo trabajado, trienios y aviso al irte.',
    desc: 'Calcula tu antigüedad en años, meses y días, los trienios cumplidos y cuándo llega el siguiente.',
    fuentes: [F.et],
    campos: [dt('a', 'Primer día en la empresa', '2017-09-04'), dt('b', 'Hasta', '2027-01-01'), din('t', 'Importe de cada trienio al mes', 25, 'Míralo en tu convenio.'), num('p', 'Años de cada tramo de antigüedad', 3, 'años'), num('pre', 'Días de preaviso si te vas', 15, 'días')],
    calcular(v) {
      const a = leerFecha(v.a), b = leerFecha(v.b); if (!a || !b || b < a || !(v.p > 0)) return error('Revisa las fechas.');
      const m = mesesEntre(a, b), r = dias(masMeses(a, m), b), k = Math.floor(m / (v.p * 12));
      return salida('Antigüedad', anosMeses(m), [['Y además', r, 'entero', 'días'], ['Días en total', dias(a, b) + 1, 'entero'], ['Tramos cumplidos', k, 'entero'], v.t > 0 && ['Complemento al mes', k * v.t], ['El siguiente lo cumples el', fecha(masMeses(a, (k + 1) * v.p * 12)), 'texto'], v.pre > 0 && ['Si avisas en esa fecha, te vas el', fecha(mas(b, v.pre)), 'texto']],
        ['La ley no obliga a pagar antigüedad: depende del convenio.', 'Al irte tienes que avisar con los días que diga tu convenio, normalmente 15. Si no avisas, pueden descontártelos del finiquito.'], { f: 'texto' });
    },
    claves: [/antiguedad|trienio|preaviso/], desdeTexto: () => ({})
  });

  T({
    id: 'horas-de-trabajo', titulo: 'Horas trabajadas: control de jornada', corto: 'Suma entrada, salida y pausas de la semana.',
    desc: 'Calcula las horas trabajadas al día y a la semana con las pausas, y si pasas de tu jornada o del descanso mínimo.',
    fuentes: [F.et],
    campos: [{ id: 'e', label: 'Entrada', tipo: 'hora', valor: '09:00' }, { id: 's', label: 'Salida', tipo: 'hora', valor: '18:30' }, num('p', 'Pausas que no cuentan', 60, 'min'), num('d', 'Días a la semana', 5), num('j', 'Tu jornada semanal', 40, 'h')],
    calcular(v) {
      const m = x => { const q = /^(\d\d?):(\d\d)/.exec(x || ''); return q ? +q[1] * 60 + +q[2] : NaN; }, a = m(v.e), b = m(v.s); if (isNaN(a) || isNaN(b)) return error('Escribe la hora de entrada y la de salida.');
      const t = Math.max(0, (b < a ? b + 1440 : b) - a - (v.p || 0)), w = t * (v.d || 0) / 60, h = x => `${Math.floor(x / 60)} h ${Math.round(x % 60)} min`, ex = w - (v.j || 0);
      return salida('Trabajas al día', h(t), [['A la semana', w, 'num', 'h'], [ex >= 0 ? 'Horas de más a la semana' : 'Horas de menos a la semana', Math.abs(ex), 'num', 'h'], ['Al mes, de media', w * 52 / 12, 'num', 'h']],
        [t > 540 ? 'Pasas de 9 horas diarias: solo se puede si lo permite el convenio o un acuerdo de empresa.' : '', 'Entre una jornada y la siguiente tiene que haber 12 horas de descanso, y una pausa de 15 minutos si trabajas más de 6 horas seguidas.', 'La empresa está obligada a registrar tu jornada cada día.'], { f: 'texto' });
    },
    claves: [/horas trabajadas|fichar|fichaje|control de jornada/], desdeTexto: () => ({})
  });

  /* ==================== AYUDAS SOCIALES ==================== */
  const A = d => U.R(Object.assign({ cat: 'utiles' }, d));
  const RG = 10045 / 12;
  A({
    id: 'ingreso-minimo-vital', prioridad: 7, titulo: 'Calculadora del ingreso mínimo vital 2027', corto: 'Cuánto te corresponde según tu familia y tus ingresos.',
    desc: 'Calcula el ingreso mínimo vital de 2027 según las personas que vivís en casa, los ingresos y el complemento por hijos.',
    fuentes: [F.imv, F.pnc],
    campos: [num('ad', 'Adultos en casa', 2), num('me', 'Menores de edad en casa', 1), siNo('mono', '¿Es una familia monoparental?'), din('ing', 'Ingresos de todos al mes', 500, 'Los netos del año pasado, entre 12.'), num('h3', 'Menores de 3 años', 0), num('h6', 'De 3 a 5 años', 1), num('h18', 'De 6 a 17 años', 0)],
    calcular(v) {
      const ad = Math.max(1, entero(v.ad)), me = entero(v.me), p = Math.min(5, ad + me), k = 1 + 0.3 * (p - 1) + (v.mono === 'si' && me ? 0.22 : 0), g = RG * k, imv = Math.max(0, g - (v.ing || 0)), ci = (v.h3 || 0) * 115 + (v.h6 || 0) * 80.5 + (v.h18 || 0) * 57.5, conCi = ci && (v.ing || 0) <= g * 3;
      const cobra = imv >= 10 ? imv : 0;
      return salida('Cobrarías al mes', cobra + (conCi ? ci : 0), [['Renta garantizada para tu casa', g], ['Ingresos', -(v.ing || 0)], ['Ingreso mínimo vital', cobra], ci > 0 && ['Complemento por hijos', conCi ? ci : 0]],
        [cobra ? 'El ingreso mínimo completa tus ingresos hasta la renta garantizada.' : 'Tus ingresos pasan de la renta garantizada, así que no cobrarías el ingreso mínimo.', conCi && !cobra ? 'Aun así podrías cobrar el complemento por hijos, que llega a familias con ingresos de hasta el triple.' : '', 'También hay un límite de patrimonio, sin contar la vivienda habitual, y hay que llevar un año de residencia legal.', 'La renta garantizada de 2027 está calculada con la pensión no contributiva aprobada. El complemento por hijos es el de 2026.']);
    },
    claves: [/ingreso minimo|\bimv\b|ayuda.*hijos/], desdeTexto: h => ({ ing: h.montos[0], me: h.hijos || undefined })
  });

  A({
    id: 'bono-social-luz', prioridad: 7, titulo: 'Bono social de la luz 2027', corto: 'Si te corresponde y cuánto te descuentan.',
    desc: 'Comprueba si puedes pedir el bono social eléctrico en 2027 según tu renta y tu familia, y cuánto ahorras al mes.',
    fuentes: [F.bono, F.rdBono],
    campos: [din('r', 'Renta anual de todos en casa', 14000, 'La base imponible de la última declaración.'), num('ad', 'Adultos', 2), num('me', 'Menores de edad', 1), siNo('mono', '¿Familia monoparental?'), siNo('fn', '¿Familia numerosa?'), siNo('esp', '¿Alguien con discapacidad desde el 33 %, dependencia o víctima de violencia?'), siNo('pen', '¿Todos sois pensionistas con pensión mínima?'), din('luz', 'Lo que pagas de luz al mes (energía y potencia)', 45), op('f', 'Descuentos de', 'feb', [['ene', 'Enero de 2027'], ['feb', 'Febrero de 2027 en adelante']])],
    calcular(v) {
      const ad = Math.max(1, entero(v.ad)), me = entero(v.me), k = 1.5 + 0.3 * (ad - 1) + 0.5 * me + (v.esp === 'si' ? 1 : 0), lim = v.mono === 'si' && me ? Math.max(8400 * k, me >= 2 ? 29400 : 25200) : 8400 * k, vul = v.fn === 'si' || v.pen === 'si' || (v.r || 0) <= lim;
      const sev = (v.r || 0) <= (v.fn === 'si' ? 16800 : v.pen === 'si' ? 8400 : lim / 2), d = v.f === 'ene' ? [42.5, 57.5] : [35, 50], p = vul ? sev ? d[1] : d[0] : 0;
      return salida(p ? 'Te descuentan al mes, hasta' : 'Bono social', (v.luz || 0) * p / 100, [['Descuento', p, 'pct'], ['Límite de renta en tu caso', lim], ['Límite para el descuento mayor', v.fn === 'si' ? 16800 : v.pen === 'si' ? 8400 : lim / 2], p > 0 && ['Ahorras al año', (v.luz || 0) * p / 100 * 12]],
        [p ? sev ? 'Cumples el límite de consumidor vulnerable severo.' : 'Cumples el límite de consumidor vulnerable.' : 'Tu renta pasa del límite.', 'Hay que tener contratada la tarifa regulada (PVPC) con una potencia de hasta 10 kW. El descuento solo llega hasta un consumo anual, que depende de tu familia.', 'Los descuentos del 42,5 % y el 57,5 % están aprobados hasta el 31 de enero de 2027. Después vuelven al 35 % y al 50 %, salvo prórroga.', 'Quien lo tiene cobra también el bono social térmico para la calefacción, una vez al año.']);
    },
    claves: [/bono social/], desdeTexto: h => ({ r: h.montos[0], me: h.hijos || undefined })
  });

  A({
    id: 'justicia-gratuita', titulo: '¿Tengo derecho a abogado de oficio gratis?', corto: 'Los límites de ingresos según tu familia.',
    desc: 'Comprueba si puedes pedir asistencia jurídica gratuita según tus ingresos brutos y las personas de tu familia.',
    fuentes: [F.ajg],
    campos: [din('ing', 'Ingresos brutos al año de la familia', 16000), num('n', 'Personas en la familia', 2)],
    calcular(v) {
      const k = Math.max(1, entero(v.n)), i = 7200, m = k === 1 ? 2 : k < 4 ? 2.5 : 3, l = i * m, ok = (v.ing || 0) <= l;
      return salida('Resultado', ok ? 'Puedes pedirla' : 'Pasas del límite', [['Tu límite al año', l], ['Tu límite al mes', l / 12], [ok ? 'Margen que te queda' : 'Te pasas en', Math.abs(l - (v.ing || 0))], ['Límite excepcional (5 veces el IPREM)', i * 5]],
        ['El límite es 2 veces el IPREM si vives solo, 2,5 veces con familia de menos de cuatro miembros y 3 veces desde cuatro. El IPREM son 600 € al mes.', 'Los trabajadores la tienen siempre en los juicios laborales, y las víctimas de violencia de género, terrorismo o trata, en los suyos.', 'Se pide en el colegio de abogados.'], { f: 'texto' });
    },
    claves: [/abogado|justicia gratuita/], desdeTexto: h => ({ ing: h.montos[0] })
  });

  A({
    id: 'iprem', titulo: 'IPREM: cuántas veces lo ganas', corto: 'El indicador que usan becas, alquiler y vivienda protegida.',
    desc: 'Convierte tus ingresos en veces el IPREM, el índice que usan las ayudas al alquiler, las becas y la vivienda protegida.',
    fuentes: [U.F.lgss],
    campos: [din('ing', 'Tus ingresos al año', 18000), op('p', 'La convocatoria usa el IPREM de', '14', [['12', '12 pagas (7.200 €)'], ['14', '14 pagas (8.400 €)']]), num('v', 'Límite que te piden', 3, 'veces')],
    calcular(v) {
      const a = 600 * +v.p, k = (v.ing || 0) / a, l = a * (v.v || 0);
      return salida('Tus ingresos son', k, [['Límite de la convocatoria', l], [k <= (v.v || 0) ? 'Te sobran' : 'Te pasas en', Math.abs(l - (v.ing || 0))], ['IPREM al mes', 600], ['IPREM al año', a]],
        [k <= (v.v || 0) ? 'Entras en ese límite.' : 'No entras en ese límite.', 'El IPREM lleva en 600 € al mes desde 2023. Cambia con los Presupuestos del Estado.', 'Lee la convocatoria: unas miran los ingresos brutos y otras la base de la Renta.'], { f: 'num', u: 'veces el IPREM' });
    },
    claves: [/iprem/], desdeTexto: h => ({ ing: h.montos[0] })
  });
})();
