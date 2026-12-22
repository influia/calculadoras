/* Argentina: calculadoras de Mercado Pago.
   Mercado Pago cambia sus costos seguido: al actualizar una cifra, cambiá también ACT (comisiones) o ACT_REND (rendimientos).
   La página oficial no se puede leer de forma automática; las cifras se cruzaron entre varios sitios que la citan. */
(function () {
  'use strict';
  const C = window.Calc;
  const ACT = '2026-12-21', ACT_REND = '2026-12-21';
  const IVA = 1.21;
  const pc = (n, d) => n.toLocaleString('es-AR', { maximumFractionDigits: d == null ? 2 : d }) + '\u00a0%';

  /* ---------- Comisiones, en % y sin IVA ---------- */
  /* Link de pago y tienda online, por grupo de provincias: [al instante, 10, 18 y 35 días] */
  const LINK = {
    a: [6.60, 4.61, 3.56, 1.56],
    b: [6.46, 4.51, 3.48, 1.53],
    c: [6.19, 4.32, 3.34, 1.47],
    d: [6.29, 4.39, 3.39, 1.49],
    e: [6.49, 4.53, 3.50, 1.54],
    f: [6.39, 4.46, 3.44, 1.51],
    g: [6.42, 4.48, 3.46, 1.52]
  };
  const PROVINCIAS = [
    ['buenos-aires', 'Buenos Aires', 'a'], ['caba', 'Ciudad de Buenos Aires', 'd'], ['catamarca', 'Catamarca', 'b'], ['chaco', 'Chaco', 'c'],
    ['chubut', 'Chubut', 'a'], ['cordoba', 'Córdoba', 'a'], ['corrientes', 'Corrientes', 'd'], ['entre-rios', 'Entre Ríos', 'a'],
    ['formosa', 'Formosa', 'b'], ['jujuy', 'Jujuy', 'd'], ['la-pampa', 'La Pampa', 'd'], ['la-rioja', 'La Rioja', 'e'],
    ['mendoza', 'Mendoza', 'b'], ['misiones', 'Misiones', 'd'], ['neuquen', 'Neuquén', 'd'], ['rio-negro', 'Río Negro', 'f'],
    ['salta', 'Salta', 'd'], ['san-juan', 'San Juan', 'c'], ['san-luis', 'San Luis', 'd'], ['santa-cruz', 'Santa Cruz', 'c'],
    ['santa-fe', 'Santa Fe', 'g'], ['santiago-del-estero', 'Santiago del Estero', 'c'], ['tierra-del-fuego', 'Tierra del Fuego', 'd'], ['tucuman', 'Tucumán', 'd']
  ];
  const DIAS_LINK = [0, 10, 18, 35];

  /* QR y Point: clave, texto, días, grupo d (CABA y otras 9), grupo a (Buenos Aires y otras 3) */
  const FORMAS = [
    ['qr-cuenta-0', 'QR con dinero en cuenta', 0, 0.80, 0.80],
    ['qr-deb-0', 'QR con débito', 0, 1.35, 1.42],
    ['qr-deb-2', 'QR con débito', 2, 0.85, 0.89],
    ['qr-cred-0', 'QR con crédito', 0, 5.99, 6.29],
    ['qr-cred-10', 'QR con crédito', 10, 4.19, 4.40],
    ['qr-prep-0', 'QR con prepaga', 0, 3.75, 3.94],
    ['pt-deb-0', 'Point con débito', 0, 2.99, 3.14],
    ['pt-deb-2', 'Point con débito', 2, 2.75, 2.89],
    ['pt-cred-0', 'Point con crédito', 0, 5.99, 6.29],
    ['pt-cred-5', 'Point con crédito', 5, 5.19, 5.45],
    ['pt-cred-10', 'Point con crédito', 10, 4.19, 4.40],
    ['pt-prep-0', 'Point con prepaga', 0, 3.75, 3.94],
    ['pt-prep-3', 'Point con prepaga', 3, 3.50, 3.67],
    ['link-0', 'Link de pago o tienda online', 0],
    ['link-10', 'Link de pago o tienda online', 10],
    ['link-18', 'Link de pago o tienda online', 18],
    ['link-35', 'Link de pago o tienda online', 35]
  ];
  const plazo = d => d ? `a ${d} días` : 'al instante';
  const forma = id => FORMAS.find(f => f[0] === id);
  const nombre = f => `${f[1]}, ${plazo(f[2])}`;
  const grupo = prov => (PROVINCIAS.find(p => p[0] === prov) || PROVINCIAS[0])[2];

  /* Para QR y Point hay valores publicados de los grupos "a" y "d". En el resto se estiman
     con la misma proporción que tiene el link de pago de esa provincia respecto de CABA. */
  function comision(id, prov) {
    const f = forma(id), g = grupo(prov);
    if (id.startsWith('link')) return { pct: LINK[g][DIAS_LINK.indexOf(f[2])], estimada: false };
    if (g === 'd' || id === 'qr-cuenta-0') return { pct: f[3], estimada: false };
    if (g === 'a') return { pct: f[4], estimada: false };
    return { pct: Math.round(f[3] * LINK[g][0] / LINK.d[0] * 100) / 100, estimada: true };
  }
  const AVISO_EST = 'Para tu provincia, la comisión de QR y Point es una estimación: puede diferir en unas décimas. Mirá la tuya en la app, en “Tu negocio” → “Costos”.';

  /* Costo de ofrecer cuotas sin interés, en %, se suma a la comisión */
  const CUOTAS = { 2: 7.79, 3: 10.49, 6: 18.69, 9: 26.49, 12: 32.29, 18: 41.59 };

  /* ---------- Rendimientos (TNA) ---------- */
  /* tope: hasta cuánto paga esa tasa; resto: TNA de lo que excede (0 si no hay dato) */
  const RINDE = [
    { l: 'Mercado Pago', tna: 19.74, id: 'mp' },
    { l: 'Fiwind', tna: 25, tope: 750000, resto: 17.6 },
    { l: 'Naranja X', tna: 20, tope: 1000000, resto: 0 },
    { l: 'Carrefour Banco', tna: 20 },
    { l: 'Personal Pay', tna: 19.76 },
    { l: 'Cocos Pay', tna: 19.06 },
    { l: 'Ualá (tasa base)', tna: 19, tope: 1000000, resto: 0 },
    { l: 'Plazo fijo Provincia', tna: 21, pf: true },
    { l: 'Plazo fijo Nación', tna: 19.25, pf: true },
    { l: 'Plazo fijo Galicia', tna: 18.25, pf: true }
  ];

  const NO_OFICIAL = ' Todacuenta no es un sitio oficial de Mercado Pago ni tiene relación con la empresa.';
  const REFERENCIA = ' Los costos son de referencia y Mercado Pago los cambia seguido: si en tu cuenta ves otro porcentaje, escribilo y usamos ese.';
  const FUENTES = [
    { t: 'Mercado Pago: costos de Point', url: 'https://www.mercadopago.com.ar/ayuda/cuanto-cuesta-recibir-pagos-con-point_2779' },
    { t: 'Mercado Pago: link de pago', url: 'https://www.mercadopago.com.ar/herramientas-para-vender/link-de-pago' },
    { t: 'Tabla por provincia (DP Tienda Online)', url: 'https://dptiendaonline.com/calculadora-cuotas-sin-interes-mercado-pago/' },
    { t: 'Tabla de QR y Point (PointWeb)', url: 'https://pointweb.com.ar/herramientas/calculadora-mercado-pago/' }
  ];
  const FUENTES_REND = [
    { t: 'Dolarito: billeteras', url: 'https://www.dolarito.ar/cotizacion/billeteras-virtuales' },
    { t: 'El Economista: billeteras y plazos fijos (11/12/2026)', url: 'https://eleconomista.com.ar/economia/ranking-billeteras-virtuales-plazos-fijos-diciembre-2026-n100399' }
  ];

  const R = d => C.registrar(Object.assign({ pais: 'ar', cat: 'mercadopago', fuentesTitulo: 'Para verificar las cifras' }, d));
  const cProv = { id: 'prov', label: 'Provincia donde vendés', tipo: 'opciones', valor: 'buenos-aires', opciones: PROVINCIAS.map(p => [p[0], p[1]]) };
  const cForma = { id: 'forma', label: 'Cómo te pagan y cuándo recibís la plata', tipo: 'opciones', valor: 'qr-cred-0', opciones: FORMAS.map(f => [f[0], nombre(f)]) };
  const cPropia = { id: 'propia', label: 'Tu comisión, si es otra', tipo: 'pct', valor: '', ph: 'opcional', nota: 'Sin IVA. Dejalo vacío para usar la de referencia.' };
  const cRet = { id: 'ret', label: 'Retención de Ingresos Brutos', tipo: 'pct', valor: 0, nota: 'Depende de tu provincia y tu inscripción. Dejá 0 si no te retienen.' };

  /* Comisión elegida: la escrita a mano o la de referencia */
  function elegida(v) {
    const ref = comision(v.forma, v.prov);
    return v.propia >= 0 ? { pct: v.propia, estimada: false } : ref;
  }

  /* ---------- 1. Cuánto te queda ---------- */
  R({
    id: 'mercado-pago-comision', prioridad: 7,
    titulo: 'Calculadora de comisiones de Mercado Pago',
    corto: 'Cuánta plata te queda al cobrar con QR, Point o link de pago.',
    desc: 'Poné cuánto cobrás y cómo te pagan, y mirá la comisión, el IVA y lo que recibís de verdad. Con los costos de tu provincia.',
    actualizado: ACT, fuentes: FUENTES,
    ayuda: 'Recibís = monto − comisión − IVA de la comisión (21 %) − retenciones.' + REFERENCIA + NO_OFICIAL,
    campos: [{ id: 'monto', label: 'Monto que cobrás', tipo: 'dinero', valor: 100000 }, cProv, cForma, cPropia, cRet],
    calcular(v, x) {
      if (!(v.monto > 0)) return { error: 'Ingresá el monto que cobrás.' };
      const c = elegida(v), com = v.monto * c.pct / 100, iva = com * (IVA - 1), ret = v.monto * (v.ret || 0) / 100;
      const neto = v.monto - com - iva - ret;
      if (neto < 0) return { error: 'Revisá los porcentajes: los descuentos superan el monto.' };
      const filas = [{ l: `Comisión (${pc(c.pct)})`, v: -com }, { l: 'IVA de la comisión (21 %)', v: -iva }];
      if (ret) filas.push({ l: 'Retención de Ingresos Brutos', v: -ret });
      filas.push({ l: 'Descuento total', v: (v.monto - neto) / v.monto * 100, f: 'pct' });
      const f = forma(v.forma);
      const exp = [`De ${x.fmt(v.monto, 'dinero')} te quedan <strong>${x.fmt(neto, 'dinero')}</strong> cobrando con ${nombre(f)}.`];
      if (ret) exp.push('La retención de Ingresos Brutos no es un costo de Mercado Pago: es un pago a cuenta que podés descontar de ese impuesto.');
      if (c.estimada) exp.push(AVISO_EST);
      return {
        principal: { l: 'Te quedan', v: neto }, filas,
        barra: [{ l: 'Recibís', v: neto, c: '#4fc1c6' }, { l: 'Comisión', v: com, c: '#e8452c' }, { l: 'IVA', v: iva, c: '#f7e463' }].concat(ret ? [{ l: 'Retención', v: ret, c: '#8c9bff' }] : []),
        ranking: {
          titulo: 'Compará cuánto te descuentan con cada forma de cobro', actual: v.forma,
          filas: FORMAS.map(o => ({ id: o[0], l: nombre(o), v: v.monto * (o[0] === v.forma ? c.pct : comision(o[0], v.prov).pct) / 100 * IVA })),
          nota: 'Comisión más IVA, sin retenciones.'
        },
        explicacion: exp
      };
    },
    claves: [/mercado ?pago/, /\bpoint\b/, /cobr\w* con (qr|link)/],
    desdeTexto(h) {
      const t = h.texto;
      const f = /link|tienda|online/.test(t) ? 'link-0' : /point|posnet/.test(t) ? (/debito/.test(t) ? 'pt-deb-0' : 'pt-cred-0')
        : /debito/.test(t) ? 'qr-deb-0' : /credito/.test(t) ? 'qr-cred-0' : /\bqr\b|dinero en cuenta/.test(t) ? 'qr-cuenta-0' : undefined;
      return { monto: h.montos[0], forma: f };
    }
  });

  /* ---------- 2. Cuánto cobrar ---------- */
  R({
    id: 'mercado-pago-cuanto-cobrar', prioridad: 8,
    titulo: '¿Cuánto cobrar con Mercado Pago para recibir lo que querés?',
    corto: 'Poné lo que querés recibir y te decimos qué precio cobrar.',
    desc: 'El cálculo al revés: escribí cuánta plata querés que te quede y te decimos qué precio poner para cubrir la comisión y el IVA.',
    actualizado: ACT, fuentes: FUENTES,
    ayuda: 'Precio = lo que querés recibir ÷ (1 − comisión × 1,21 − retención). Sumar el porcentaje al precio no alcanza, porque la comisión se cobra sobre el precio final.' + REFERENCIA + NO_OFICIAL,
    campos: [{ id: 'neto', label: 'Lo que querés recibir', tipo: 'dinero', valor: 100000 }, cProv, cForma, cPropia, cRet],
    calcular(v, x) {
      if (!(v.neto > 0)) return { error: 'Ingresá cuánto querés recibir.' };
      const c = elegida(v), d = c.pct / 100 * IVA + (v.ret || 0) / 100;
      if (d >= 1) return { error: 'Revisá los porcentajes: los descuentos superan el precio.' };
      const p = v.neto / (1 - d);
      const exp = [`Para que te queden ${x.fmt(v.neto, 'dinero')} limpios, el precio tiene que ser <strong>${x.fmt(p, 'dinero')}</strong>. Si cobrás ${x.fmt(v.neto, 'dinero')}, recibís ${x.fmt(v.neto * (1 - d), 'dinero')}.`,
        'Usalo para fijar un precio único para todos. La Ley 25.065 (art. 37) no permite cobrar más caro a quien paga con tarjeta en un pago.'];
      if (c.estimada) exp.push(AVISO_EST);
      return {
        principal: { l: 'Precio a cobrar', v: p },
        filas: [{ l: `Comisión (${pc(c.pct)}) más IVA`, v: -p * c.pct / 100 * IVA }].concat(v.ret ? [{ l: 'Retención de Ingresos Brutos', v: -p * v.ret / 100 }] : [])
          .concat([{ l: 'Recibís', v: v.neto }, { l: 'Diferencia sobre lo que querés recibir', v: (p / v.neto - 1) * 100, f: 'pct' }]),
        explicacion: exp
      };
    },
    claves: [/(cuanto (tengo que |debo )?cobrar|que precio|para recibir|para que me quede).*mercado ?pago/, /mercado ?pago.*(cuanto (tengo que |debo )?cobrar|que precio|para recibir|para que me quede)/],
    desdeTexto(h) { return { neto: h.montos[0] }; }
  });

  /* ---------- 3. Cobrar ya o esperar ---------- */
  const CANALES = { link: ['link-0', 'link-10', 'link-18', 'link-35'], qr: ['qr-cred-0', 'qr-cred-10'], point: ['pt-cred-0', 'pt-cred-5', 'pt-cred-10'] };
  R({
    id: 'mercado-pago-cobrar-ya-o-esperar', prioridad: 9,
    titulo: 'Mercado Pago: ¿conviene cobrar en el momento o esperar?',
    corto: 'Compará la comisión de cobrar ya con la de esperar unos días.',
    desc: 'Mercado Pago cobra menos si esperás para recibir la plata. Mirá cuánto ganás por esperar y qué plazo te conviene.',
    actualizado: ACT, fuentes: FUENTES,
    ayuda: 'Para cada plazo calculamos lo que recibís y lo llevamos a valor de hoy con la tasa que indicás: recibido ÷ (1 + TNA × días ÷ 365). Gana el valor más alto. La “tasa de cobrar ya” es el costo anual de adelantar la plata.' + ' Los costos son de referencia: revisalos en tu cuenta.' + NO_OFICIAL,
    campos: [
      { id: 'monto', label: 'Monto que cobrás', tipo: 'dinero', valor: 100000 }, cProv,
      { id: 'canal', label: 'Cómo cobrás con tarjeta de crédito', tipo: 'opciones', valor: 'link', opciones: [['link', 'Link o tienda'], ['qr', 'QR'], ['point', 'Point']] },
      { id: 'tna', label: 'Cuánto vale tu plata por año (TNA)', tipo: 'pct', valor: 40, nota: 'Si te falta plata para trabajar, poné la tasa del préstamo que tomarías. Si te sobra, lo que te rinde.' }
    ],
    calcular(v, x) {
      if (!(v.monto > 0)) return { error: 'Ingresá el monto que cobrás.' };
      let est = false;
      const ops = CANALES[v.canal].map(id => {
        const c = comision(id, v.prov), d = forma(id)[2], neto = v.monto * (1 - c.pct / 100 * IVA);
        est = est || c.estimada;
        return { d, neto, hoy: neto / (1 + (v.tna || 0) / 100 * d / 365) };
      });
      const ya = ops[0], mejor = ops.reduce((a, b) => b.hoy > a.hoy ? b : a), ult = ops[ops.length - 1];
      const tasa = o => (o.neto / ya.neto - 1) * 365 / o.d * 100;
      const exp = [mejor.d
        ? `<strong>Te conviene cobrar ${plazo(mejor.d)}</strong>: recibís ${x.fmt(mejor.neto - ya.neto, 'dinero')} más que cobrando en el momento.`
        : `<strong>Te conviene cobrar en el momento.</strong> Con una plata que vale ${pc(v.tna || 0)} anual, esperar no compensa.`,
      `Cobrar ya en vez de esperar ${ult.d} días equivale a tomar un préstamo al <strong>${pc(tasa(ult), 0)} anual</strong> (TNA). Si conseguís plata más barata, esperá.`];
      if (est) exp.push(AVISO_EST);
      return {
        principal: { l: mejor.d ? `Conviene esperar ${mejor.d} días · recibís` : 'Conviene cobrar en el momento · recibís', v: mejor.neto },
        filas: ops.map(o => ({ l: o.d ? `Recibís a ${o.d} días` : 'Recibís en el momento', v: o.neto })).concat([{ l: `Tasa de cobrar ya en vez de a ${ult.d} días (TNA)`, v: tasa(ult), f: 'pct' }]),
        explicacion: exp
      };
    },
    claves: [/mercado ?pago.*(esperar|al instante|en el momento|plazo|acredit|\d+ dias)/, /(esperar|al instante|en el momento|acredit).*mercado ?pago/],
    desdeTexto(h) { return { monto: h.montos[0], canal: /point/.test(h.texto) ? 'point' : /\bqr\b/.test(h.texto) ? 'qr' : undefined }; }
  });

  /* ---------- 4. Cuotas sin interés ---------- */
  R({
    id: 'mercado-pago-cuotas-sin-interes', prioridad: 10,
    titulo: 'Mercado Pago: cuánto te cuesta ofrecer cuotas sin interés',
    corto: 'Lo que te descuentan por vender en 3, 6 o 12 cuotas sin interés.',
    desc: 'Las cuotas “sin interés” las paga el que vende. Calculá cuánto te queda de cada venta y qué precio necesitás para no perder plata.',
    actualizado: ACT, fuentes: FUENTES,
    ayuda: 'Recibís = precio − comisión del link de pago con IVA − costo de las cuotas. Las tablas publicadas no coinciden en si el costo de las cuotas suma IVA, por eso podés elegirlo; por defecto lo sumamos, para no quedarnos cortos. Vale para ventas con link de pago o tienda online.' + REFERENCIA + NO_OFICIAL,
    campos: [
      { id: 'monto', label: 'Precio de venta', tipo: 'dinero', valor: 100000 }, cProv,
      { id: 'cuotas', label: 'Cuotas sin interés', tipo: 'opciones', valor: 3, opciones: Object.keys(CUOTAS).map(k => [+k, k + ' cuotas']) },
      { id: 'dias', label: 'Cuándo recibís la plata', tipo: 'opciones', valor: 0, opciones: [[0, 'Al instante'], [10, '10 días'], [18, '18 días'], [35, '35 días']] },
      { id: 'iva', label: '¿Sumar IVA al costo de las cuotas?', tipo: 'opciones', valor: 'si', opciones: [['si', 'Sí'], ['no', 'No']] },
      { id: 'propia', label: 'Tu costo por cuotas, si es otro', tipo: 'pct', valor: '', ph: 'opcional', nota: 'Dejalo vacío para usar el de referencia.' }
    ],
    calcular(v, x) {
      if (!(v.monto > 0)) return { error: 'Ingresá el precio de venta.' };
      const k = v.iva === 'si' ? IVA : 1, com = comision('link-' + v.dias, v.prov).pct / 100 * IVA;
      const costo = q => (q === v.cuotas && v.propia >= 0 ? v.propia : CUOTAS[q]) / 100 * k;
      const d = com + costo(v.cuotas);
      if (d >= 1) return { error: 'Revisá el costo por cuotas: supera el precio.' };
      const neto = v.monto * (1 - d), unPago = v.monto * (1 - com), precio = unPago / (1 - d);
      return {
        principal: { l: `Te quedan vendiendo en ${v.cuotas} cuotas`, v: neto },
        filas: [{ l: 'Comisión con IVA', v: -v.monto * com }, { l: 'Costo de las cuotas', v: -v.monto * costo(v.cuotas) }, { l: 'Descuento total', v: d * 100, f: 'pct' },
          { l: 'Te quedarían en un pago', v: unPago }, { l: 'Precio para recibir lo mismo que en un pago', v: precio }],
        barra: [{ l: 'Recibís', v: neto, c: '#4fc1c6' }, { l: 'Comisión', v: v.monto * com, c: '#f7e463' }, { l: 'Cuotas', v: v.monto * costo(v.cuotas), c: '#e8452c' }],
        ranking: { titulo: 'Compará cuánto te queda según las cuotas', actual: String(v.cuotas), filas: [{ id: '1', l: 'Un pago', v: unPago }].concat(Object.keys(CUOTAS).map(q => ({ id: q, l: q + ' cuotas', v: Math.max(0, v.monto * (1 - com - costo(+q))) }))) },
        explicacion: [`Tu cliente paga ${v.cuotas} cuotas de ${x.fmt(v.monto / v.cuotas, 'dinero')}, pero vos recibís <strong>${x.fmt(neto, 'dinero')}</strong>: ofrecer las cuotas te cuesta ${x.fmt(unPago - neto, 'dinero')} por venta.`,
          `Antes de ofrecerlas, fijate que tu margen de ganancia sea mayor al ${pc(d * 100, 1)}. Si no, vendés a pérdida.`]
      };
    },
    claves: [/mercado ?pago.*cuotas|cuotas.*mercado ?pago/, /ofrecer.*cuotas|vender en cuotas/],
    desdeTexto(h) { return { monto: h.montos[0], cuotas: CUOTAS[h.meses] ? h.meses : undefined }; }
  });

  /* ---------- 5. Costo del mes ---------- */
  R({
    id: 'mercado-pago-costo-mensual', prioridad: 11,
    titulo: 'Cuánto te cobra Mercado Pago por mes',
    corto: 'Sumá tus ventas por QR, débito, crédito y link y mirá el costo total.',
    desc: 'Repartí tus ventas del mes según cómo te pagan y mirá cuánto se va en comisiones, por mes y por año, y cuánto ahorrás si esperás para recibir la plata.',
    actualizado: ACT, fuentes: FUENTES,
    ayuda: 'Sumamos la comisión de cada forma de cobro más el 21 % de IVA. “Esperando” usa el plazo más barato de cada una: débito a 2 días, crédito con Point a 10 y link a 35. No incluye retenciones ni cuotas sin interés. Los costos son de referencia: revisalos en tu cuenta.' + NO_OFICIAL,
    campos: [
      cProv,
      { id: 'cuenta', label: 'Ventas por QR con dinero en cuenta', tipo: 'dinero', valor: 1500000 },
      { id: 'debito', label: 'Ventas con débito en Point', tipo: 'dinero', valor: 1000000 },
      { id: 'credito', label: 'Ventas con crédito en Point', tipo: 'dinero', valor: 1000000 },
      { id: 'link', label: 'Ventas por link o tienda online', tipo: 'dinero', valor: 500000 },
      { id: 'cuando', label: 'Cuándo recibís la plata', tipo: 'opciones', valor: 'ya', opciones: [['ya', 'Al instante'], ['espera', 'Esperando']] }
    ],
    calcular(v, x) {
      const M = [['cuenta', 'QR con dinero en cuenta', 'qr-cuenta-0', 'qr-cuenta-0', '#4fc1c6'], ['debito', 'Débito', 'pt-deb-0', 'pt-deb-2', '#8c9bff'], ['credito', 'Crédito', 'pt-cred-0', 'pt-cred-10', '#e8452c'], ['link', 'Link o tienda', 'link-0', 'link-35', '#f7e463']];
      const ventas = M.reduce((a, m) => a + (v[m[0]] || 0), 0);
      if (!(ventas > 0)) return { error: 'Ingresá tus ventas del mes en al menos una forma de cobro.' };
      const costo = (m, i) => (v[m[0]] || 0) * comision(m[i], v.prov).pct / 100 * IVA;
      const suma = i => M.reduce((a, m) => a + costo(m, i), 0);
      const i = v.cuando === 'ya' ? 2 : 3, tot = suma(i), ahorro = suma(2) - suma(3);
      const exp = [`De ${x.fmt(ventas, 'dinero')} que vendés, <strong>${x.fmt(tot, 'dinero')}</strong> se van en comisiones: ${pc(tot / ventas * 100)} de tus ventas.`];
      if (ahorro > 0) exp.push(v.cuando === 'ya' ? `Si esperaras para recibir la plata, ahorrarías ${x.fmt(ahorro, 'dinero')} por mes.` : `Por esperar para recibir la plata ahorrás ${x.fmt(ahorro, 'dinero')} por mes.`);
      if (((v.debito || 0) + (v.credito || 0)) > 0 && comision('pt-deb-0', v.prov).estimada) exp.push(AVISO_EST);
      return {
        principal: { l: 'Pagás de comisiones por mes', v: tot },
        filas: M.filter(m => v[m[0]] > 0).map(m => ({ l: m[1], v: costo(m, i) })).concat([{ l: 'Por año', v: tot * 12 }, { l: 'Te quedan por mes', v: ventas - tot }]),
        barra: M.filter(m => v[m[0]] > 0).map(m => ({ l: m[1], v: costo(m, i), c: m[4] })),
        explicacion: exp
      };
    },
    claves: [/mercado ?pago.*(por mes|al mes|mensual)|(por mes|al mes|mensual).*mercado ?pago/],
    desdeTexto(h) { return { cuenta: h.montos[0] }; }
  });

  /* ---------- 6. Rendimiento ---------- */
  function rinde(o, monto, dias) {
    if (o.pf) return monto * (Math.pow(1 + o.tna / 100 * 30 / 365, dias / 30) - 1);
    const g = (m, tna) => m * (Math.pow(1 + tna / 100 / 365, dias) - 1);
    const base = o.tope ? Math.min(monto, o.tope) : monto;
    return g(base, o.tna) + g(monto - base, o.resto || 0);
  }
  R({
    id: 'mercado-pago-rendimiento', prioridad: 12,
    titulo: '¿Cuánto rinde tu plata en Mercado Pago?',
    corto: 'Lo que ganás por día y por mes, comparado con otras billeteras y plazo fijo.',
    desc: 'Calculá cuánto ganás dejando tu plata en Mercado Pago, comparalo con otras billeteras y con un plazo fijo, y fijate si le gana a la inflación.',
    actualizado: ACT_REND, fuentes: FUENTES_REND,
    ayuda: 'En las billeteras sumamos el rendimiento día a día: monto × ((1 + TNA ÷ 365)^días − 1). En el plazo fijo suponemos que lo renovás cada 30 días con los intereses. Donde hay tope, lo que lo supera cuenta con la tasa menor o sin rendimiento. Las tasas cambian todos los días y no están garantizadas: mirá la de hoy en la app y escribila.' + NO_OFICIAL,
    campos: [
      { id: 'monto', label: 'Plata que dejás', tipo: 'dinero', valor: 500000 },
      { id: 'dias', label: 'Cuántos días', tipo: 'num', valor: 30 },
      { id: 'tna', label: 'Tasa de Mercado Pago (TNA)', tipo: 'pct', valor: RINDE[0].tna, nota: 'La ves en la app, en la sección de rendimientos.' },
      { id: 'inf', label: 'Inflación mensual que esperás', tipo: 'pct', valor: 2.2 }
    ],
    calcular(v, x) {
      if (!(v.monto > 0 && v.dias > 0)) return { error: 'Ingresá el monto y los días.' };
      if (!(v.tna >= 0)) return { error: 'Ingresá la tasa de Mercado Pago.' };
      const mp = { l: 'Mercado Pago', id: 'mp', tna: v.tna }, g = rinde(mp, v.monto, v.dias);
      const inf = v.monto * (Math.pow(1 + (v.inf || 0) / 100, v.dias / 30) - 1), real = g - inf;
      const ops = [mp].concat(RINDE.slice(1)).filter(o => !o.pf || v.dias >= 30).map(o => ({ id: o.id || o.l, l: `${o.l} (${pc(o.tna)})`, v: rinde(o, v.monto, v.dias) }));
      const mejor = ops.reduce((a, b) => b.v > a.v ? b : a);
      const exp = [`En ${v.dias} días, ${x.fmt(v.monto, 'dinero')} se transforman en <strong>${x.fmt(v.monto + g, 'dinero')}</strong>.`];
      if (v.inf > 0) exp.push(real >= 0 ? `Le ganás a la inflación por ${x.fmt(real, 'dinero')}.` : `Ojo: con una inflación de ${pc(v.inf)} por mes, para no perder tendrías que ganar ${x.fmt(inf, 'dinero')}. Tu plata pierde ${x.fmt(-real, 'dinero')} de poder de compra. Igual es mejor que dejarla quieta.`);
      exp.push(mejor.id === 'mp' ? 'De las opciones que comparamos, es la que más rinde para ese monto.' : `De las opciones que comparamos, la que más rinde para ese monto es ${mejor.l}: ${x.fmt(mejor.v - g, 'dinero')} más. Antes de mover la plata, mirá sus condiciones y topes.`);
      return {
        principal: { l: `Ganás en ${v.dias} días`, v: g },
        filas: [{ l: 'Ganás el primer día', v: v.monto * v.tna / 36500 }, { l: 'Total que tenés al final', v: v.monto + g }, { l: 'Rendimiento del período', v: g / v.monto * 100, f: 'pct' }, { l: 'Después de la inflación', v: real }],
        ranking: { titulo: 'Compará con otras billeteras y plazo fijo', actual: 'mp', filas: ops, nota: 'Es una referencia, no un consejo de inversión. Tasas de billeteras del 21/12/2026; Personal Pay y plazos fijos, del 11/12/2026.' + (v.dias < 30 ? ' El plazo fijo no aparece porque el mínimo es de 30 días.' : '') },
        explicacion: exp
      };
    },
    claves: [/(rinde|rendimiento|gano|interes\w*|invertir|dejo|dejar).*(mercado ?pago|billetera)|(mercado ?pago|billetera).*(rinde|rendimiento|gano|invertir)/, /billetera virtual/],
    desdeTexto(h) { return { monto: h.montos[0], dias: h.dias ?? (h.meses ? h.meses * 30 : h.anios ? h.anios * 365 : undefined), tna: h.pct ?? undefined }; }
  });

  /* ---------- 7. Costo real de un préstamo ---------- */
  /* Tasa mensual que iguala lo recibido con las cuotas */
  function tasaMensual(monto, cuota, n) {
    let lo = 0, hi = 10;
    for (let k = 0; k < 100; k++) { const i = (lo + hi) / 2, va = cuota * (1 - Math.pow(1 + i, -n)) / i; if (va > monto) lo = i; else hi = i; }
    return (lo + hi) / 2;
  }
  R({
    id: 'mercado-pago-prestamo', prioridad: 13,
    titulo: 'Costo real de un préstamo de Mercado Pago',
    corto: 'Poné la cuota que te muestra la app y mirá la tasa que pagás de verdad.',
    desc: 'Con tres datos que te muestra la app (cuánto te dan, el valor de la cuota y cuántas son) calculamos cuánto pagás de más y la tasa real.',
    ayuda: 'Buscamos la tasa mensual que iguala la plata que recibís con las cuotas, suponiendo que la primera vence al mes. El costo efectivo anual es (1 + tasa mensual)^12 − 1. Como la cuota ya incluye IVA y otros cargos, el resultado se puede comparar con el CFTEA que te informan. Sirve también para otras billeteras o bancos.' + NO_OFICIAL,
    campos: [
      { id: 'monto', label: 'Plata que recibís', tipo: 'dinero', valor: 500000 },
      { id: 'cuota', label: 'Valor de cada cuota', tipo: 'dinero', valor: 75000 },
      { id: 'n', label: 'Cantidad de cuotas mensuales', tipo: 'num', valor: 12 }
    ],
    calcular(v, x) {
      const n = Math.round(v.n || 0);
      if (!(v.monto > 0 && v.cuota > 0 && n > 0)) return { error: 'Completá los tres datos.' };
      const total = v.cuota * n, mas = total - v.monto;
      if (mas < -0.5) return { error: `Las cuotas suman ${x.fmt(total, 'dinero')}, menos de lo que recibís. Revisá los datos.` };
      const i = mas < 0.5 ? 0 : tasaMensual(v.monto, v.cuota, n);
      if (i > 9.9) return { error: 'La tasa da demasiado alta. Revisá los datos.' };
      return {
        principal: { l: 'Costo efectivo anual', v: (Math.pow(1 + i, 12) - 1) * 100, f: 'pct' },
        filas: [{ l: 'Total que devolvés', v: total }, { l: 'Pagás de más', v: mas }, { l: 'Tasa por mes', v: i * 100, f: 'pct' }],
        barra: [{ l: 'Lo que te prestan', v: v.monto, c: '#4fc1c6' }, { l: 'Lo que pagás de más', v: mas, c: '#e8452c' }],
        explicacion: [`Te dan ${x.fmt(v.monto, 'dinero')} y devolvés <strong>${x.fmt(total, 'dinero')}</strong>: por cada $ 100 que te prestan, devolvés $ ${(total / v.monto * 100).toLocaleString('es-AR', { maximumFractionDigits: 0 })}.`,
          'Para comparar préstamos, mirá siempre el costo efectivo anual y no solo la cuota: una cuota baja en muchos meses puede salir más cara. Probalo con “¿Y si…?”.']
      };
    },
    claves: [/prestamo.*mercado ?pago|mercado ?pago.*prestamo|mercado ?credito|costo real.*prestamo/],
    desdeTexto(h) { return { monto: h.montos[0], cuota: h.montos[1], n: h.meses ?? undefined }; }
  });
})();
