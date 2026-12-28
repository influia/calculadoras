/* El dólar en Argentina: precios del día, historia, comparador y calculadoras.
   La página ar/dolar.html (dolar-ui.js) usa los mismos datos. Todo se pide desde el navegador. */
(function () {
  'use strict';
  const C = window.Calc;

  /* ---------- Comparador de dólar ----------
     Tipos de dólar: DolarApi. Bancos y casas: CriptoYa, que a veces deja de seguir a una entidad y repite
     un precio de hace meses: por eso se muestra solo lo que tiene menos de DIAS_VIGENTE días. */
  const DIAS_VIGENTE = 5;
  const TIPOS_DOLAR = [
    ['blue', 'Dólar blue', 'Mercado informal'],
    ['bolsa', 'Dólar MEP', 'Con bonos, desde una cuenta de inversión'],
    ['contadoconliqui', 'Contado con liquidación', 'Con bonos, para tener los dólares afuera'],
    ['cripto', 'Dólar cripto', 'Con criptomonedas'],
    ['tarjeta', 'Dólar tarjeta', 'Consumos en el exterior, con la percepción incluida', 'compra'],
    ['mayorista', 'Dólar mayorista', 'Solo bancos y empresas', 'referencia']
  ];
  const BANCOS = [
    ['bna', 'Banco Nación', 'https://www.bna.com.ar/'], ['galicia', 'Banco Galicia', 'https://www.galicia.ar/'],
    ['santander', 'Banco Santander', 'https://www.santander.com.ar/'], ['bbva', 'BBVA', 'https://www.bbva.com.ar/'],
    ['macro', 'Banco Macro', 'https://www.macro.com.ar/'], ['bapro', 'Banco Provincia', 'https://www.bancoprovincia.com.ar/'],
    ['ciudad', 'Banco Ciudad', 'https://www.bancociudad.com.ar/'], ['icbc', 'ICBC', 'https://www.icbc.com.ar/'],
    ['supervielle', 'Banco Supervielle', 'https://www.supervielle.com.ar/'], ['patagonia', 'Banco Patagonia', 'https://www.bancopatagonia.com.ar/'],
    ['credicoop', 'Banco Credicoop', 'https://www.bancocredicoop.coop/'], ['hipotecario', 'Banco Hipotecario', 'https://www.hipotecario.com.ar/'],
    ['comafi', 'Banco Comafi', 'https://www.comafi.com.ar/'], ['columbia', 'Banco Columbia'],
    ['piano', 'Banco Piano'], ['mariva', 'Banco Mariva'],
    ['brubank', 'Brubank', 'https://www.brubank.com/']
  ];
  const CASAS = [['pluscambio', 'Plus Cambio'], ['plazacambio', 'Plaza Cambio'], ['triacambio', 'Tria Cambio'], ['prex', 'Prex']];
  const DIARIOS = [
    ['Infobae', 'https://www.infobae.com/economia/divisas/dolar-hoy/'], ['La Nación', 'https://www.lanacion.com.ar/dolar-hoy/'],
    ['Clarín', 'https://www.clarin.com/economia/'], ['El Cronista', 'https://www.cronista.com/MercadosOnline/dolar.html'],
    ['Ámbito', 'https://www.ambito.com/contenidos/dolar.html']
  ];
  const vivo = { tipos: null, bancos: null, monedas: null, historia: {}, inflacion: null, riesgo: null, listo: false, conHistoria: false };
  const HISTORICOS = [['oficial', 'Dólar oficial'], ['blue', 'Dólar blue'], ['bolsa', 'Dólar MEP']];
  const traer = (clave, minutos, url, armar) => {
    const g = C.leer(clave, null);
    if (g && Date.now() - g.t < minutos * 6e4) return Promise.resolve(g.v);
    return fetch(url).then(r => r.ok ? r.json() : Promise.reject()).then(j => { const v = armar(j); C.guardar(clave, { t: Date.now(), v }); return v; }).catch(() => (g && g.v) || null);
  };
  const cotizacion = d => ({ compra: +d.compra, venta: +d.venta, t: Date.parse(d.fechaActualizacion) });
  /* La historia del MEP trae días con un precio disparatado (24 al 26/12/2026: compra 1.597, venta 1.928,80).
     Se reconocen porque la compra y la venta quedan muy lejos entre sí, algo que en el MEP no pasa. */
  const creible = (casa, d) => d.venta > 0 && (casa !== 'bolsa' || !d.compra || Math.abs(d.venta / d.compra - 1) <= 0.05);
  const API = 'https://api.argentinadatos.com/v1/';
  const unaVez = fn => { let p; return () => p || (p = fn()); };
  const D = C.dolar = {
    vivo, TIPOS_DOLAR, DIARIOS, HISTORICOS,
    precios: unaVez(() => Promise.all([
      traer('dolar:tipos', 10, 'https://dolarapi.com/v1/dolares', l => Object.fromEntries(l.map(d => [d.casa, cotizacion(d)]))),
      traer('dolar:bancos', 10, 'https://criptoya.com/api/bancostodos', o => Object.fromEntries(Object.entries(o).map(([k, d]) => [k, { compra: +d.totalBid, venta: +d.totalAsk, t: d.time * 1000 }]))),
      traer('dolar:monedas', 30, 'https://dolarapi.com/v1/cotizaciones', l => Object.fromEntries(l.map(d => [d.moneda, cotizacion(d)])))
    ]).then(([t, b, m]) => { vivo.tipos = t; vivo.bancos = b; vivo.monedas = m; vivo.listo = true; })),
    historia: unaVez(() => Promise.all([
      ...HISTORICOS.map(([k]) => traer('dolar:historia:' + k, 180, API + 'cotizaciones/dolares/' + k, l => l.filter(d => creible(k, d)).map(d => [d.fecha, +d.venta]))),
      traer('dolar:inflacion', 720, API + 'finanzas/indices/inflacion', l => l.slice(-240).map(d => [d.fecha.slice(0, 7), d.valor])),
      traer('dolar:riesgo', 180, API + 'finanzas/indices/riesgo-pais/ultimo', d => d)
    ]).then(r => {
      HISTORICOS.forEach(([k], i) => { if (r[i]) vivo.historia[k] = r[i]; });
      vivo.inflacion = r[3]; vivo.riesgo = r[4]; vivo.conHistoria = true;
    })),
    /* Cotización de un día, o la del último día anterior con datos */
    enFecha(casa, fecha) {
      const l = vivo.historia[casa] || [];
      let a = 0, b = l.length;
      while (a < b) { const m = (a + b) >> 1; if (l[m][0] <= fecha) a = m + 1; else b = m; }
      return a ? l[a - 1] : null;
    },
    vigente: q => vigente(q),
    bancos: () => deVivo(BANCOS, vivo.bancos, 'venta')
  };
  const ESPERA = { error: 'Buscando los precios de hoy…' };
  /* Precio del día de un tipo de dólar, o 0 si no hay uno reciente */
  const hoy = (casa, lado = 'venta') => { const q = (vivo.tipos || {})[casa]; return vigente(q) ? q[lado] : 0; };
  const deVivo = (lista, datos, lado) => lista.filter(([k]) => vigente((datos || {})[k])).map(([k, l, web]) => ({ l, web, p: datos[k][lado], t: datos[k].t })).sort((a, b) => lado === 'venta' ? a.p - b.p : b.p - a.p);
  const vigente = q => q && q.compra > 0 && q.venta > 0 && Date.now() - q.t < DIAS_VIGENTE * 864e5;
  C.registrar({
    pais: 'ar', id: 'comparar-dolar', cat: 'dolar', prioridad: 6,
    titulo: 'Comparador de dólar: bancos, blue y MEP',
    corto: 'Poné un monto y mirá cuánto te dan en cada banco y con cada tipo de dólar.',
    desc: 'Convertí pesos a dólares, o al revés, y compará lado a lado los bancos, el blue, el MEP, el cripto y el tarjeta con los últimos precios.',
    actualizado: '2026-12-28', fuentesTitulo: 'De dónde salen los precios',
    fuentes: [{ t: 'DolarApi (tipos de dólar)', url: 'https://dolarapi.com/' }, { t: 'CriptoYa (bancos y casas de cambio)', url: 'https://criptoya.com/' }],
    ayuda: `Para comprar dólares usamos el precio de venta de cada lugar, y para vender, el de compra. Mostramos solo precios de los últimos ${DIAS_VIGENTE} días, cada uno con su fecha. Son orientativos: el que vale es el que te confirma el banco al momento de operar.`,
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'num', valor: 100000, nota: 'En pesos si querés comprar dólares, o en dólares si querés venderlos.' },
      { id: 'dir', label: 'Convertir', tipo: 'opciones', valor: 'ars-usd', opciones: [['ars-usd', 'Pesos a dólares'], ['usd-ars', 'Dólares a pesos']] },
      { id: 'propio', label: '¿Viste otro precio? (opcional)', tipo: 'num', valor: '', ph: 'ej. 1.650', nota: 'El de un diario, tu banco o una casa de cambio. Lo sumamos a la comparación.' }
    ],
    cargar: () => D.precios(),
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto.' };
      if (!vivo.listo) return ESPERA;
      const compro = v.dir === 'ars-usd', f = compro ? 'usd' : 'dinero';
      const cuenta = p => compro ? v.monto / p : v.monto * p;
      const pesos = n => C.fmt(n, 'dinero', 'ar');
      const fila = (l, q, nota, web) => ({ l, nota, web, p: compro ? q.venta : q.compra, t: q.t });
      const orden = l => l.sort((a, b) => compro ? a.p - b.p : b.p - a.p);
      const lado = compro ? 'venta' : 'compra';
      const bancos = deVivo(BANCOS, vivo.bancos, lado), casas = deVivo(CASAS, vivo.bancos, lado);
      const deTipo = TIPOS_DOLAR.filter(([k, , , uso]) => vigente((vivo.tipos || {})[k]) && (compro || uso !== 'compra'));
      const tipos = orden(deTipo.filter(x => x[3] !== 'referencia').map(([k, l, n]) => fila(l, vivo.tipos[k], n)))
        .concat(deTipo.filter(x => x[3] === 'referencia').map(([k, l, n]) => fila(l, vivo.tipos[k], n)));
      const propio = v.propio > 0 ? { l: 'El precio que viste', p: v.propio } : null;
      if (!bancos.length && !tipos.length && !propio) return { error: 'No pudimos traer los precios de hoy. Probá en un rato, o escribí un precio que hayas visto para hacer la cuenta.' };

      const cuando = t => t ? new Date(t).toLocaleString('es-AR', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }) : '';
      const tabla = (titulo, filas, aviso) => filas.length ? `<h3>${titulo}</h3><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Dónde</th><th scope="col">${compro ? 'Te venden a' : 'Te compran a'}</th><th scope="col">${compro ? 'Te dan' : 'Recibís'}</th></tr></thead><tbody>${filas.map(x =>
        `<tr><th scope="row">${x.web ? `<a href="${x.web}" target="_blank" rel="noopener">${x.l}</a>` : x.l}<small>${[x.nota, cuando(x.t)].filter(Boolean).join(' · ')}</small></th><td>${pesos(x.p)}</td><td><strong>${C.fmt(cuenta(x.p), f, 'ar')}</strong></td></tr>`).join('')}</tbody></table></div>${aviso ? `<p class="aviso">${aviso}</p>` : ''}` : '';
      const enlaces = l => l.map(([t, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t).join(' · ');
      const sinPrecio = BANCOS.filter(([k]) => !vigente((vivo.bancos || {})[k])).map(([, l, u]) => [l, u]);

      const mejor = bancos[0] || propio || tipos[0], peor = bancos[bancos.length - 1];
      const filas = [{ l: compro ? 'Precio de venta' : 'Precio de compra', v: mejor.p }];
      if (bancos.length > 1) filas.push({ l: `Diferencia con el banco menos conveniente (${peor.l})`, v: Math.abs(cuenta(mejor.p) - cuenta(peor.p)), f });
      if (propio && mejor !== propio) filas.push({ l: 'Con el precio que viste', v: cuenta(propio.p), f });
      const blue = tipos.find(x => x.l === 'Dólar blue'), mep = tipos.find(x => x.l === 'Dólar MEP');
      if (blue && mejor !== blue) filas.push({ l: 'Con el dólar blue', v: cuenta(blue.p), f });
      if (mep && mejor !== mep) filas.push({ l: 'Con el dólar MEP', v: cuenta(mep.p), f });
      const montoTxt = compro ? pesos(v.monto) : 'US$ ' + v.monto.toLocaleString('es-AR');
      return {
        principal: { l: `${montoTxt} ${bancos.length ? `en ${mejor.l}, el banco más conveniente entre los que tienen precio reciente` : mejor === propio ? 'con el precio que viste' : 'con ' + mejor.l.toLowerCase().replace(/mep$/, 'MEP')}`, v: cuenta(mejor.p), f },
        filas,
        html: `<section class="comparador">${propio ? tabla('Tu precio', [propio]) : ''}${tabla('Bancos', bancos, 'Para operar necesitás una cuenta en ese banco. Algunos no atienden al público en general.')}
          ${sinPrecio.length ? `<p class="aviso">Sin precio reciente en nuestra fuente. Miralo en la web de cada uno y escribilo arriba: ${enlaces(sinPrecio)}.</p>` : ''}
          ${tabla('Otros tipos de dólar', tipos)}${tabla('Casas de cambio y billeteras', casas)}
          <h3>Lo que publican los diarios</h3><p>Abrí la cotización de cada uno: ${enlaces(DIARIOS)}. Si ves un precio distinto, escribilo arriba y lo comparamos.</p></section>`
      };
    },
    claves: [/compar\w* (el )?dolar|dolar (en|por) banco|que banco/],
    desdeTexto(h) { return { monto: h.montos[0] }; }
  });

  const FUENTES = [{ t: 'DolarApi (precios del día)', url: 'https://dolarapi.com/' }, { t: 'ArgentinaDatos (historia e inflación)', url: 'https://argentinadatos.com/' }];
  const pesos = n => C.fmt(n, 'dinero', 'ar'), usd = n => C.fmt(n, 'usd', 'ar'), pct = n => C.fmt(n, 'pct', 'ar');
  const VACIO = 'Si lo dejás vacío, usamos el del día.';
  const base = { pais: 'ar', cat: 'dolar', prioridad: 6, actualizado: '2026-12-28', fuentesTitulo: 'De dónde salen los precios', fuentes: FUENTES.slice(0, 1), cargar: () => D.precios() };

  /* Percepción de Ganancias o Bienes Personales sobre el dólar tarjeta: revisar si cambia */
  const PERCEPCION = 0.30;
  C.registrar({ ...base, id: 'dolar-tarjeta',
    titulo: 'Calculadora de dólar tarjeta',
    corto: 'Cuánto te sale en pesos una compra en dólares, y qué parte podés recuperar.',
    desc: 'Poné lo que cuesta en dólares una compra en el exterior o una suscripción y mirá cuánto pagás en pesos con la percepción del 30 %, y cuánto si usás tus propios dólares.',
    ayuda: 'Multiplicamos el monto por el dólar oficial de venta y sumamos la percepción del 30 % a cuenta de Ganancias o Bienes Personales. Tu banco puede usar un dólar oficial un poco distinto. Algunos servicios digitales del exterior suman además 21 % de IVA, que acá no está incluido.',
    campos: [
      { id: 'usd', label: 'Cuánto cuesta en dólares', tipo: 'num', valor: 100 },
      { id: 'cot', label: 'Dólar oficial de tu banco (venta)', tipo: 'num', valor: '', nota: VACIO }
    ],
    calcular(v) {
      if (!(v.usd > 0)) return { error: 'Ingresá el monto en dólares.' };
      const of = v.cot > 0 ? v.cot : hoy('oficial');
      if (!of) return vivo.listo ? { error: 'No pudimos traer el precio de hoy. Escribí el dólar oficial de tu banco.' } : ESPERA;
      const neto = v.usd * of, per = neto * PERCEPCION;
      const filas = [{ l: 'Compra al dólar oficial', v: neto }, { l: 'Percepción del 30 %', v: per }, { l: 'Dólar tarjeta', v: of * (1 + PERCEPCION) }];
      const mep = hoy('bolsa');
      if (mep) filas.push({ l: 'Si pagás el resumen con dólares comprados al MEP', v: v.usd * mep });
      return { principal: { l: `${usd(v.usd)} con tarjeta, pagando en pesos`, v: neto + per }, filas,
        barra: [{ l: 'Compra', v: neto, c: 'var(--agua)' }, { l: 'Percepción', v: per, c: 'var(--rojo)' }],
        explicacion: ['La percepción es un pago a cuenta: según tu situación, podés descontarla de Ganancias o Bienes Personales, o pedirle la devolución a ARCA.', 'Si pagás el consumo en dólares del resumen con dólares de tu cuenta, no te cobran la percepción.'] };
    },
    claves: [/dolar tarjeta|compra en el exterior|suscripcion en dolares|dolar turista/], desdeTexto(h) { return { usd: h.montos[0] }; }
  });

  C.registrar({ ...base, id: 'dolar-mep',
    titulo: 'Calculadora de dólar MEP',
    corto: 'Cuántos dólares te quedan comprando MEP, con la comisión incluida.',
    desc: 'Calculá cuántos dólares te quedan comprando dólar MEP después de la comisión de tu broker, y compará con el oficial.',
    ayuda: 'Restamos la comisión al monto y dividimos por el precio del MEP. El precio cambia durante el día y según el bono que uses, así que el resultado es una referencia.',
    campos: [
      { id: 'monto', label: 'Pesos que querés usar', tipo: 'num', valor: 500000 },
      { id: 'com', label: 'Comisión total, con IVA', tipo: 'pct', valor: 0.7, nota: 'Mirala en el tarifario de tu banco o broker. Si te cobran al comprar y al vender el bono, sumá las dos.' },
      { id: 'cot', label: 'Precio del dólar MEP', tipo: 'num', valor: '', nota: VACIO }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto en pesos.' };
      const mep = v.cot > 0 ? v.cot : hoy('bolsa'), com = v.com > 0 ? v.com : 0;
      if (com >= 100) return { error: 'Revisá la comisión: tiene que ser menor a 100 %.' };
      if (!mep) return vivo.listo ? { error: 'No pudimos traer el precio de hoy. Escribí el precio del MEP que ves en tu broker.' } : ESPERA;
      const gasto = v.monto * com / 100, d = (v.monto - gasto) / mep, final = v.monto / d, of = hoy('oficial');
      const filas = [{ l: 'Precio del MEP', v: mep }, { l: 'Comisión', v: gasto }, { l: 'Lo que te sale cada dólar al final', v: final }];
      if (of) filas.push({ l: 'Con el dólar oficial de referencia', v: v.monto / of, f: 'usd' });
      return { principal: { l: `Con ${pesos(v.monto)} en MEP te quedan`, v: d, f: 'usd' }, filas,
        explicacion: of ? [Math.abs(final / of - 1) < 0.0005 ? 'Hoy el MEP y el oficial te salen prácticamente lo mismo.' : `Hoy el MEP con comisión te sale ${pct(Math.abs(final / of - 1) * 100)} ${final > of ? 'más' : 'menos'} que el oficial de referencia.`] : [] };
    },
    claves: [/\bmep\b|dolar bolsa/], desdeTexto(h) { return { monto: h.montos[0] }; }
  });

  C.registrar({ ...base, id: 'brecha-cambiaria',
    titulo: 'Calculadora de brecha cambiaria',
    corto: 'Qué diferencia hay entre el blue, el MEP o cualquier dólar y el oficial.',
    desc: 'Calculá la brecha entre dos tipos de dólar, en porcentaje y en pesos, con los precios del día o con los que escribas.',
    ayuda: 'La brecha es cuánto más caro es un dólar que otro: dividimos el primero por el segundo y le restamos uno.',
    campos: [
      { id: 'a', label: 'Dólar a comparar', tipo: 'num', valor: '', nota: 'Si lo dejás vacío, usamos el blue del día.' },
      { id: 'b', label: 'Dólar de base', tipo: 'num', valor: '', nota: 'Si lo dejás vacío, usamos el oficial del día.' }
    ],
    calcular(v) {
      const a = v.a > 0 ? v.a : hoy('blue'), b = v.b > 0 ? v.b : hoy('oficial');
      if (!a || !b) return vivo.listo ? { error: 'No pudimos traer los precios de hoy. Escribí los dos valores.' } : ESPERA;
      const filas = [{ l: 'Dólar comparado', v: a }, { l: 'Dólar de base', v: b }, { l: 'Diferencia por dólar', v: a - b }];
      TIPOS_DOLAR.filter(([k]) => k !== 'blue' && hoy(k)).forEach(([k, l]) => filas.push({ l: `${l} contra tu base`, v: (hoy(k) / b - 1) * 100, f: 'pct' }));
      return { principal: { l: 'Brecha', v: (a / b - 1) * 100, f: 'pct' }, filas };
    },
    claves: [/brecha/]
  });

  C.registrar({ ...base, id: 'dolar-o-plazo-fijo', fuentes: FUENTES.slice(0, 1),
    titulo: '¿Dólar o plazo fijo?',
    corto: 'A cuánto tiene que llegar el dólar para ganarle a un plazo fijo.',
    desc: 'Mirá hasta qué precio tiene que subir el dólar para que convenga más que un plazo fijo en pesos, y probá con el precio que vos esperás.',
    ayuda: 'El precio de equilibrio es el dólar de hoy más lo que rinde el plazo fijo en esos días. Es una cuenta, no un pronóstico: nadie sabe a cuánto va a estar el dólar.',
    campos: [
      { id: 'monto', label: 'Pesos que tenés', tipo: 'num', valor: 1000000 },
      { id: 'tna', label: 'Tasa del plazo fijo (TNA)', tipo: 'pct', valor: 25, nota: 'Es un ejemplo: poné la que te ofrece tu banco.' },
      { id: 'dias', label: 'Plazo', tipo: 'num', u: 'días', valor: 30 },
      { id: 'cot', label: 'A cuánto comprás el dólar hoy', tipo: 'num', valor: '', nota: 'Si lo dejás vacío, usamos el oficial del día.' },
      { id: 'futuro', label: '¿A cuánto creés que lo vas a vender? (opcional)', tipo: 'num', valor: '' }
    ],
    calcular(v) {
      if (!(v.monto > 0) || !(v.dias > 0) || !(v.tna >= 0)) return { error: 'Completá el monto, la tasa y los días.' };
      const p = v.cot > 0 ? v.cot : hoy('oficial');
      if (!p) return vivo.listo ? { error: 'No pudimos traer el precio de hoy. Escribí a cuánto comprás el dólar.' } : ESPERA;
      const r = v.tna / 100 * v.dias / 365, final = v.monto * (1 + r), eq = p * (1 + r), d = v.monto / p;
      const filas = [{ l: 'Dólar de hoy', v: p }, { l: 'Tiene que subir', v: r * 100, f: 'pct' }, { l: 'Plazo fijo al vencer', v: final }, { l: 'Dólares que comprás hoy', v: d, f: 'usd' }];
      const exp = [`Si dentro de ${v.dias} días vendés tus dólares a más de ${pesos(eq)}, ganaste más con el dólar. Si los vendés a menos, convenía el plazo fijo.`];
      if (v.futuro > 0) {
        const x = d * v.futuro;
        filas.push({ l: 'Tus dólares al precio que esperás', v: x });
        exp.push(Math.abs(x - final) < 1 ? 'Con ese precio, las dos opciones dan lo mismo.' : `Con ese precio conviene ${x > final ? 'el dólar' : 'el plazo fijo'}, por ${pesos(Math.abs(x - final))}.`);
      }
      return { principal: { l: 'El dólar tiene que llegar a', v: eq }, filas, explicacion: exp };
    },
    claves: [/dolar o plazo|plazo fijo o dolar/], desdeTexto(h) { return { monto: h.montos[0], tna: h.pct || undefined, dias: h.dias || undefined }; }
  });

  const haceUnAnio = () => { const d = new Date(); d.setFullYear(d.getFullYear() - 1); return d.toISOString().slice(0, 10); };
  C.registrar({ ...base, id: 'dolar-historico', fuentes: FUENTES,
    titulo: 'Cuánto valía el dólar en una fecha',
    corto: 'El precio del oficial, el blue o el MEP desde 2011 y cuánto subió hasta hoy.',
    desc: 'Elegí un día y mirá cuánto valía el dólar oficial, el blue o el MEP, cuánto subió desde entonces y si le ganó a la inflación.',
    ayuda: 'Usamos el precio de venta de ese día. Si no hubo cotización, tomamos la del último día anterior con datos. La comparación con la inflación suma los índices mensuales publicados después de esa fecha.',
    campos: [
      { id: 'fecha', label: 'Fecha', tipo: 'fecha', valor: haceUnAnio() },
      { id: 'casa', label: 'Tipo de dólar', tipo: 'opciones', valor: 'oficial', opciones: [['oficial', 'Oficial'], ['blue', 'Blue'], ['bolsa', 'MEP']] },
      { id: 'usd', label: 'Dólares', tipo: 'num', valor: 100 }
    ],
    cargar: () => Promise.all([D.precios(), D.historia()]),
    calcular(v) {
      if (!vivo.conHistoria) return { error: 'Buscando la historia del dólar…' };
      const l = vivo.historia[v.casa];
      if (!l || !l.length) return { error: 'No pudimos traer la historia del dólar. Probá en un rato.' };
      const dia = t => new Date(t + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
      if (!v.fecha) return { error: 'Elegí una fecha.' };
      const x = D.enFecha(v.casa, v.fecha);
      if (!x) return { error: `Para este dólar tenemos datos desde el ${dia(l[0][0])}.` };
      const h = hoy(v.casa) || l[l.length - 1][1], n = v.usd > 0 ? v.usd : 1, sube = h / x[1] - 1;
      const filas = [{ l: 'Precio de hoy', v: h }, { l: 'Cambio desde entonces', v: sube * 100, f: 'pct' }, { l: `${usd(n)} ese día`, v: n * x[1] }, { l: `${usd(n)} hoy`, v: n * h }];
      const meses = (vivo.inflacion || []).filter(([m]) => m > x[0].slice(0, 7)), exp = [];
      if (meses.length && vivo.inflacion[0][0] <= x[0].slice(0, 7)) {
        const inf = meses.reduce((a, [, i]) => a * (1 + i / 100), 1), mes = new Date(meses[meses.length - 1][0] + '-15T12:00:00').toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
        filas.push({ l: `Inflación desde entonces, hasta ${mes}`, v: (inf - 1) * 100, f: 'pct' }, { l: 'Si hubiera subido igual que la inflación', v: x[1] * inf });
        exp.push(h > x[1] * inf ? 'En ese tiempo el dólar subió más que los precios.' : 'En ese tiempo los precios subieron más que el dólar: con los mismos dólares, hoy comprás menos cosas en Argentina.');
      }
      if (x[0] !== v.fecha) exp.push(`No hay cotización del día elegido, así que usamos la del ${dia(x[0])}.`);
      return { principal: { l: `El ${dia(x[0])}, el dólar ${{ oficial: 'oficial', blue: 'blue', bolsa: 'MEP' }[v.casa]} valía`, v: x[1] }, filas, explicacion: exp };
    },
    claves: [/cuanto (valia|estaba|costaba) el dolar|dolar historico|historia del dolar/]
  });

  const MONEDAS = [['EUR', 'Euro', '€'], ['BRL', 'Real', 'R$'], ['CLP', 'Peso chileno', 'CLP'], ['UYU', 'Peso uruguayo', 'UYU'], ['USD', 'Dólar oficial', 'US$']];
  D.MONEDAS = MONEDAS;
  C.registrar({ ...base, id: 'conversor-monedas',
    titulo: 'Conversor de euro, real y otras monedas',
    corto: 'Pasá pesos a euros, reales, pesos chilenos o uruguayos, y al revés.',
    desc: 'Convertí pesos argentinos a euros, reales, pesos chilenos o pesos uruguayos con la cotización oficial de referencia, o al revés.',
    ayuda: 'Es una cotización de referencia. En una casa de cambio o con tarjeta el precio puede ser bastante distinto, sobre todo en las monedas de países vecinos.',
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'num', valor: 100 },
      { id: 'moneda', label: 'Moneda', tipo: 'opciones', valor: 'EUR', opciones: MONEDAS.map(([k, l]) => [k, l]) },
      { id: 'dir', label: 'Convertir', tipo: 'opciones', valor: 'a-pesos', opciones: [['a-pesos', 'A pesos argentinos'], ['de-pesos', 'Desde pesos argentinos']] },
      { id: 'cot', label: 'Cotización en pesos', tipo: 'num', valor: '', nota: VACIO }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto.' };
      const m = MONEDAS.find(([k]) => k === v.moneda), q = (vivo.monedas || {})[v.moneda], a = v.dir === 'a-pesos';
      const p = v.cot > 0 ? v.cot : vigente(q) ? (a ? q.compra : q.venta) : 0;
      if (!p) return vivo.listo ? { error: 'No pudimos traer la cotización de hoy. Escribila y hacemos la cuenta.' } : ESPERA;
      const num = n => `${m[2]} ${n.toLocaleString('es-AR', { maximumFractionDigits: 2 })}`, d = (vivo.monedas || {}).USD;
      const filas = [{ l: `Cotización usada (1 ${m[1].toLowerCase()})`, v: p }];
      if (v.moneda !== 'USD' && vigente(d)) filas.push({ l: 'Equivale en dólares oficiales', v: (a ? v.monto * p : v.monto) / d.venta, f: 'usd' });
      return { principal: a ? { l: `${num(v.monto)} son`, v: v.monto * p } : { l: `${pesos(v.monto)} son`, v: num(v.monto / p), f: 'texto' }, filas };
    },
    claves: [/\beuros?\b|\breal(es)?\b|peso chileno|pesos chilenos|uruguayos?/],
    desdeTexto(h) { return { monto: h.montos[0], moneda: /euro/.test(h.texto) ? 'EUR' : /chilen/.test(h.texto) ? 'CLP' : /uruguay/.test(h.texto) ? 'UYU' : 'BRL', dir: /pesos a |pesos en /.test(h.texto) ? 'de-pesos' : 'a-pesos' }; }
  });
})();
