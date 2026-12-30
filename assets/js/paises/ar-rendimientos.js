/* Dónde rinde más tu plata: compara billeteras, cuentas remuneradas y plazos fijos con las tasas del día.
   Tasas: ArgentinaDatos. La de los fondos sale de su valor de cuotaparte.
   El aviso legal del BCRA prohíbe el uso comercial de sus datos sin permiso, aunque su Régimen de Transparencia los deja usar
   citando la fuente. Ante la duda, CON_BCRA deja afuera los plazos fijos que vienen de ahí.
   La API suma y saca entidades sin avisar: las conocidas tienen nombre propio en CUENTAS y BANCOS, y las nuevas entran igual. */
(function () {
  'use strict';
  const C = window.Calc, API = 'https://api.argentinadatos.com/v1/finanzas/';
  const CON_BCRA = false;   // si algún día hay permiso: true, y sumar el BCRA a fuentes, ayuda y aviso
  const HORAS = 3;          // cada cuánto se vuelven a pedir los datos (lo que recomienda ArgentinaDatos)
  const DIAS_VIGENTE = 10;  // una tasa con fecha más vieja no se muestra
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pc = (n, d = 2) => n.toLocaleString('es-AR', { maximumFractionDigits: d }) + '\u00a0%';
  const plata = n => '$\u00a0' + n.toLocaleString('es-AR', { maximumFractionDigits: 0 });
  const fechaCorta = f => new Date(f + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' });

  /* Billeteras que ponen la plata en un fondo: su tasa se calcula con las dos últimas cuotapartes */
  const FONDOS = [
    ['Mercado Fondo - Clase A', 'Mercado Pago'],
    ['Delta Pesos - Clase X', 'Personal Pay'],
    ['Cocos Ahorro - Clase A', 'Cocos'],
    ['Vinci Compass Liquidez - Clase G', 'Lemon'],
    ['Pellegrini Liquidez Pesos - Clase C', 'Banco Nación, Cuenta Pellegrini+']
  ];
  /* Cuentas con tasa fija. pide: requisito (no compite salvo que se lo incluya). resto: tasa de lo que pasa el tope.
     desde: el monto elige el escalón. minDias: queda inmovilizada. */
  const CUENTAS = {
    'BELO': { l: 'Belo' },
    'BICA CUENTA POSITIVA 1': { l: 'Banco Bica, Cuenta Positiva', desde: 20000001 },
    'BICA CUENTA POSITIVA 2': { l: 'Banco Bica, Cuenta Positiva', desde: 2250001 },
    'BICA CUENTA POSITIVA 3': { l: 'Banco Bica, Cuenta Positiva', desde: 750001 },
    'BICA CUENTA POSITIVA 4': { l: 'Banco Bica, Cuenta Positiva', desde: 1 },
    'BNA': { l: 'Banco Nación, cuenta sueldo', pide: 'Cobrar tu sueldo o jubilación ahí' },
    'BRUBANK CUENTA MAX': { l: 'Brubank, Cuenta Max' },
    'BRUBANK CUENTA MAX SELECCIONADA': { l: 'Brubank, Cuenta Max', pide: 'Solo clientes que elige el banco' },
    'CARREFOUR BANCO': { l: 'Carrefour Banco', tope: 4876800, nota: 'Podés ingresar hasta $\u00a04.876.800 por mes' },
    'CRESIUM': { l: 'Cresium', pide: 'Solo empresas' },
    'FIWIND': { l: 'Fiwind', resto: 17.6, nota: 'Es una bonificación que pueden sacar sin aviso' }, // resto: dato del 21/12/2026
    'MONTEMAR PAY': { l: 'Montemar Pay' },
    'NARANJA X': { l: 'Naranja X' },
    'NARANJA X FRASCOS 7-13': { l: 'Naranja X, Frascos', minDias: 7, nota: 'Queda fija de 7 a 28 días' },
    'NARANJA X FRASCOS 14-27': { omitir: true }, 'NARANJA X FRASCOS 28': { omitir: true },
    'SUPERVIELLE': { l: 'Banco Supervielle', pide: 'Cobrar tu sueldo ahí' },
    'SUPERVIELLE HIT IOL': { l: 'Banco Supervielle, Cuenta Hit IOL', pide: 'Tener la Cuenta Hit IOL' },
    'UALA': { l: 'Ualá', minimo: 10000 },
    'UALA PLUS 1': { l: 'Ualá Plus 1', pide: 'Sumar $ 50.000 por mes en ciertas operaciones' },
    'UALA PLUS 2': { l: 'Ualá Plus 2', pide: 'Sumar $ 500.000 por mes en ciertas operaciones' }
  };
  const BANCOS = {
    'BANCO DE LA NACION ARGENTINA': 'Banco Nación', 'BANCO DE GALICIA Y BUENOS AIRES S.A.': 'Banco Galicia', 'BANCO BBVA ARGENTINA S.A.': 'BBVA',
    'BANCO SANTANDER ARGENTINA S.A.': 'Banco Santander', 'BANCO DE LA PROVINCIA DE BUENOS AIRES': 'Banco Provincia', 'BANCO MACRO S.A.': 'Banco Macro',
    'INDUSTRIAL AND COMMERCIAL BANK OF CHINA (ARGENTINA) S.A.U.': 'ICBC', 'BANCO DE LA CIUDAD DE BUENOS AIRES': 'Banco Ciudad', 'BANCO PATAGONIA S.A.': 'Banco Patagonia',
    'BANCO CREDICOOP COOPERATIVO LIMITADO': 'Banco Credicoop', 'BANCO BICA S.A.': 'Banco Bica', 'BANCO CMF S.A.': 'Banco CMF', 'BANCO COMAFI SOCIEDAD ANONIMA': 'Banco Comafi',
    'BANCO DE COMERCIO S.A.': 'Banco de Comercio', 'BANCO DE FORMOSA S.A.': 'Banco Formosa', 'BANCO DE LA PROVINCIA DE CORDOBA S.A.': 'Bancor (Córdoba)', 'BANCO DEL CHUBUT S.A.': 'Banco del Chubut',
    'BANCO DEL SOL S.A.': 'Banco del Sol', 'BANCO DINO S.A.': 'Banco Dino', 'BANCO HIPOTECARIO S.A.': 'Banco Hipotecario', 'BANCO JULIO SOCIEDAD ANONIMA': 'Banco Julio', 'BANCO MARIVA S.A.': 'Banco Mariva',
    'BANCO MERIDIAN S.A.': 'Banco Meridian', 'BANCO VOII S.A.': 'Banco Voii', 'BIBANK S.A.': 'Bibank', 'CRÉDITO REGIONAL COMPAÑÍA FINANCIERA S.A.U.': 'Crédito Regional', 'REBA COMPAÑIA FINANCIERA S.A.': 'Reba', 'UALA': 'Ualá'
  };
  /* La fuente le asigna a Tierra del Fuego la tasa y la web del Banco Provincia de Buenos Aires */
  const DUDOSOS = ['BANCO PROVINCIA DE TIERRA DEL FUEGO'];
  const prolijo = s => String(s).toLowerCase().replace(/(^|[\s(])\S/g, x => x.toUpperCase());
  const web = u => /^https?:\/\//.test(u || '') ? u.split('?')[0] : '';

  function cuentas(lista) {
    return lista.map(x => {
      const k = CUENTAS[x.fondo] || { l: prolijo(x.fondo), pide: x.condicionesCorto || (x.condiciones ? String(x.condiciones).slice(0, 120) : '') };
      if (k.omitir || !(x.tna >= 0)) return null;
      return { l: k.l, tna: x.tna * 100, tope: k.desde ? 0 : x.tope || k.tope || 0, resto: k.resto || 0, desde: k.desde || 0, hasta: k.desde && x.tope ? x.tope : 0, minimo: k.minimo || 0, minDias: k.minDias || x.plazoMinDias || 0, pide: k.pide || '', nota: k.nota || '', fecha: x.fecha };
    }).filter(Boolean);
  }
  function fondos(hoy, antes) {
    const en = (l, n) => (l || []).find(x => x.fondo === n);
    return FONDOS.map(([n, l]) => {
      const a = en(hoy, n), b = en(antes, n), dias = a && b ? Math.round((Date.parse(a.fecha) - Date.parse(b.fecha)) / 864e5) : 0;
      if (!(dias > 0 && a.vcp > 0 && b.vcp > 0)) return null;
      const tna = (a.vcp / b.vcp - 1) / dias * 36500;
      return tna > 0 && tna < 200 ? { l, tna, tope: 0, resto: 0, minDias: 0, pide: '', nota: 'La tasa cambia todos los días', fecha: a.fecha } : null;
    }).filter(Boolean);
  }
  function plazos(lista) {
    return lista.filter(x => (CON_BCRA || !/bcra\.gob\.ar/.test(x.logo || '')) && !DUDOSOS.includes(x.entidad) && !/tuplazofijo\.com/.test(x.enlace || '')).map(x => {
      /* Brubank paga según el plan: usamos el gratuito */
      const tasas = (x.tasas || []).filter(t => !t.etiqueta || !/plan (plus|ultra)/i.test(t.etiqueta)).map(t => ({ a: t.montoMinimo || 0, b: t.montoMaximo || Infinity, d1: t.plazoMinDias, d2: t.plazoMaxDias, tna: t.tna * 100 }));
      const cli = (x.tnaClientes || 0) * 100, no = (x.tnaNoClientes || 0) * 100, plan = tasas.length < (x.tasas || []).length;
      const base = plan ? 0 : Math.max(cli, no);
      return { l: BANCOS[x.entidad] || prolijo(x.entidad), pf: true, base, tasas, web: web(x.enlace), nota: !/bcra\.gob\.ar/.test(x.logo || '') ? 'Se hace desde su app' : no > cli ? 'Tasa para quienes no son clientes' : no > 0 ? 'Podés hacerlo sin ser cliente' : 'Para clientes' };
    }).filter(x => x.base > 0 || x.tasas.length);
  }

  const vivo = { listo: false, cuentas: [], plazos: [], inflacion: null, t: 0 };
  const pedir = (clave, rutas, armar) => {
    const g = C.leer(clave, null);
    if (g && Date.now() - g.t < HORAS * 36e5) return Promise.resolve(g);
    return Promise.all(rutas.map(r => fetch(API + r).then(x => x.ok ? x.json() : Promise.reject()))).then(r => { const n = { t: Date.now(), v: armar(...r) }; C.guardar(clave, n); return n; })
      .catch(() => g && Date.now() - g.t < DIAS_VIGENTE * 864e5 ? g : null);
  };
  let promesa;
  const cargar = () => promesa || (promesa = Promise.all([
    pedir('rinde:cuentas', ['fci/otros/ultimo'], cuentas),
    pedir('rinde:fondos', ['fci/mercadoDinero/ultimo', 'fci/mercadoDinero/penultimo'], fondos),
    pedir('rinde:plazos', ['tasas/plazoFijo'], plazos),
    pedir('rinde:inflacion', ['indices/inflacion'], l => l.slice(-3).map(x => [x.fecha.slice(0, 7), x.valor]))
  ]).then(([c, f, p, i]) => {
    const vigente = x => Date.now() - Date.parse(x.fecha) < DIAS_VIGENTE * 864e5;
    vivo.cuentas = [...(c ? c.v : []), ...(f ? f.v : [])].filter(vigente);
    /* JSON guarda Infinity como null */
    vivo.plazos = (p ? p.v : []).map(x => Object.assign({}, x, { tasas: x.tasas.map(t => Object.assign({}, t, { b: t.b == null ? Infinity : t.b })) }));
    vivo.inflacion = i && i.v.length ? i.v : null;
    vivo.t = Math.min(...[c, f, p].filter(Boolean).map(x => x.t)); vivo.sinMP = !vivo.cuentas.some(x => x.l === 'Mercado Pago');
    vivo.listo = true;
  }));

  /* Lo que se gana con una opción. null: no se puede usar con ese monto o plazo */
  function ganancia(o, monto, dias) {
    if (o.pf) {
      if (dias < 30) return null;
      const de = d => (o.tasas.find(t => monto >= t.a && monto <= t.b && d >= t.d1 && d <= t.d2) || {}).tna;
      const corta = de(30) || o.base, d = dias === 365 && !de(365) ? 360 : dias, larga = dias > 30 ? de(d) : 0; // algunos bancos informan 360 días como un año
      const renovando = corta ? monto * (Math.pow(1 + corta / 100 * 30 / 365, dias / 30) - 1) : 0, unico = larga ? monto * larga / 100 * d / 365 : 0;
      if (!renovando && !unico) return null;
      return unico > renovando ? { g: unico, tna: larga, modo: `Un solo plazo de ${d} días` } : { g: renovando, tna: corta, modo: dias > 30 ? 'A 30 días, renovando con los intereses' : 'A 30 días' };
    }
    if (monto < o.minimo || monto < o.desde || (o.hasta && monto > o.hasta) || dias < o.minDias || !o.tna) return null;
    const crece = (m, tna) => m * (Math.pow(1 + tna / 36500, dias) - 1), base = o.tope ? Math.min(monto, o.tope) : monto;
    return { g: crece(base, o.tna) + crece(monto - base, o.resto), tna: o.tna, modo: '' };
  }
  function opciones(monto, dias, libre, requisitos) {
    return vivo.cuentas.concat(libre ? [] : vivo.plazos).filter(o => (requisitos || !o.pide) && !(libre && o.minDias))
      .map(o => { const r = ganancia(o, monto, dias); return r && Object.assign({ o }, r); }).filter(Boolean).sort((a, b) => b.g - a.g);
  }
  /* Reparte la plata: llena las cuentas con tope que pagan más que la mejor sin tope, y el resto va a esa */
  function repartir(monto, dias, ops) {
    const sinTope = ops.filter(x => !x.o.tope && !x.o.desde)
      .sort((a, b) => b.g - a.g)[0];
    if (!sinTope) return null;
    const partes = []; let queda = monto;
    ops.filter(x => x.o.tope && x.o.tope < monto).map(x => ({ x, r: ganancia(x.o, x.o.tope, dias) })).filter(y => y.r && y.r.g / y.x.o.tope > sinTope.g / monto)
      .sort((a, b) => b.r.g / b.x.o.tope - a.r.g / a.x.o.tope).slice(0, 2).forEach(({ x }) => { const m = Math.min(queda, x.o.tope); if (m > 0) { partes.push([x.o, m]); queda -= m; } });
    if (!partes.length) return null;
    if (queda > 0) partes.push([sinTope.o, queda]);
    const rs = partes.map(([o, m]) => ganancia(o, m, dias));
    return rs.every(Boolean) ? { partes, g: rs.reduce((a, r) => a + r.g, 0) } : null;
  }
  const nombre = o => (o.pf ? 'Plazo fijo ' : '') + o.l, enFrase = o => (o.pf ? 'el plazo fijo de ' : '') + o.l;

  C.rinde = { vivo, cargar, ganancia, opciones, repartir, cuentas, fondos, plazos };
  C.registrar({
    pais: 'ar', id: 'donde-rinde-mas', cat: 'finanzas', prioridad: 13,
    dibujo: ['assets/img/rinde.webp', 'Una calculadora riega una planta que da monedas de oro'],
    titulo: 'Dónde rinde más tu plata',
    corto: 'Poné cuánto tenés y mirá qué banco o billetera paga más hoy, y si le ganás a la inflación.',
    desc: 'Poné cuánto tenés y comparamos las billeteras, las cuentas que pagan intereses y los plazos fijos con las tasas de hoy. También te decimos si le ganás a la inflación.',
    fuentesTitulo: 'De dónde salen las tasas',
    fuentes: [{ t: 'ArgentinaDatos', url: 'https://argentinadatos.com' }, { t: 'INDEC (inflación)', url: 'https://www.indec.gob.ar/' }],
    ayuda: `En las cuentas y billeteras sumamos el interés de cada día. En el plazo fijo usamos la tasa a 30 días y suponemos que lo renovás con los intereses, o un solo plazo más largo si el banco informa esa tasa y conviene más. Lo que pasa el tope de una cuenta lo contamos sin interés, salvo que sepamos cuánto paga. Mercado Pago, Personal Pay, Cocos, Lemon y Pellegrini+ invierten en un fondo: su tasa es la del último día con datos y puede cambiar. Es una selección: no están todos los bancos. No es una recomendación de inversión y ninguna empresa nos paga por aparecer.`,
    campos: [
      { id: 'monto', label: 'Cuánta plata tenés', tipo: 'dinero', valor: 1000000 },
      { id: 'dias', label: 'Cuánto tiempo la dejás', tipo: 'opciones', valor: '30', opciones: [['7', '1 semana'], ['30', '1 mes (30 días)'], ['60', '2 meses (60 días)'], ['90', '3 meses (90 días)'], ['180', '6 meses (180 días)'], ['365', '1 año']] },
      { id: 'mano', label: '¿Puede quedar fija?', tipo: 'opciones', valor: 'todo', opciones: [['todo', 'Sí, puede'], ['libre', 'No, la quiero a mano']], nota: 'En un plazo fijo no la podés sacar antes de que venza.' },
      { id: 'pide', label: 'Cuentas con requisitos', tipo: 'opciones', valor: 'no', opciones: [['no', 'No mostrar'], ['si', 'Mostrar']], nota: 'Por ejemplo, las que piden cobrar el sueldo ahí.' },
      { id: 'tengo', label: 'Tasa que te pagan hoy (opcional)', tipo: 'pct', valor: '', ph: 'ej. 15', nota: 'La TNA de tu cuenta o del plazo fijo de tu banco.' },
      { id: 'inf', label: 'Inflación por mes (opcional)', tipo: 'pct', valor: '', ph: 'ej. 2', nota: 'Vacío: el promedio de los últimos 3 meses.' }
    ],
    cargar,
    calcular(v, x) {
      if (!(v.monto > 0)) return { error: 'Ingresá cuánta plata tenés.' };
      if (!vivo.listo) return { error: 'Buscando las tasas de hoy…' };
      const dias = +v.dias, libre = v.mano === 'libre', $ = n => x.fmt(n, 'dinero');
      const ops = opciones(v.monto, dias, libre, v.pide === 'si');
      if (!ops.length) return { error: 'No pudimos traer las tasas de hoy. Probá de nuevo en un rato.' };
      const m = ops[0], usual = vivo.inflacion ? vivo.inflacion.reduce((a, b) => a + b[1], 0) / vivo.inflacion.length : null;
      const inf = v.inf >= 0 && v.inf !== null ? v.inf : usual, sube = inf == null ? null : v.monto * (Math.pow(1 + inf / 100, dias / 30) - 1);
      const plazo = { 7: '1 semana', 30: '30 días', 60: '60 días', 90: '90 días', 180: '180 días', 365: '1 año' }[dias];
      const filas = [{ l: 'Tasa anual (TNA)', v: m.tna, f: 'pct' }, { l: 'Total que tenés al final', v: v.monto + m.g }];
      if (sube != null) filas.push({ l: 'Lo que tendrías que ganar para empatarle a la inflación', v: sube }, { l: m.g >= sube ? 'Le ganás a la inflación por' : 'Perdés contra la inflación', v: Math.abs(m.g - sube) });
      const exp = [];
      if (sube != null) exp.push(`Con una inflación de ${pc(inf, 1)} por mes${v.inf >= 0 ? '' : ', el promedio de los últimos tres meses publicados'}, ${ops.filter(o => o.g >= sube).length ? `<strong>${ops.filter(o => o.g >= sube).length} de las ${ops.length} opciones</strong> le ganan a la inflación.` : 'ninguna de las opciones le gana a la inflación. Igual pierde menos que quieta.'}`);
      if (v.tengo >= 0) {
        const hoy = v.monto * (Math.pow(1 + v.tengo / 36500, dias) - 1);
        exp.push(m.g > hoy ? `Donde la tenés ganás ${$(hoy)}. Con ${esc(enFrase(m.o))} serían ${$(m.g - hoy)} más.` : 'Lo que te pagan hoy es igual o mejor que todo lo que comparamos.');
      }
      const mp = ops.find(y => y.o.l === 'Mercado Pago');
      if (mp && mp !== m && !(v.tengo >= 0)) exp.push(`Si la dejás en Mercado Pago (${pc(mp.tna)}) ganás ${$(mp.g)}. Con ${esc(enFrase(m.o))} serían ${$(m.g - mp.g)} más.`);
      const r = repartir(v.monto, dias, ops);
      if (r && r.g > m.g * 1.01) exp.push(`<strong>Si la repartís, ganás ${$(r.g)}</strong>, que son ${$(r.g - m.g)} más: ${r.partes.map(([o, n]) => `${$(n)} en ${esc(enFrase(o))}`).join(' y ')}.`);
      if (dias > 30) exp.push('Las tasas pueden cambiar antes de que termine el plazo. Tomalo como una estimación.');
      const fila = (y, i) => {
        const o = y.o, notas = [o.pide && 'Requisito: ' + o.pide, o.pf ? y.modo : o.minDias ? '' : 'La sacás cuando quieras', o.tope && o.tope < 1e9 && !/ingresar/.test(o.nota) && `${o.pf ? '' : 'Paga hasta '}${plata(o.tope)}`, o.nota, o.fecha && 'Dato del ' + fechaCorta(o.fecha)].filter(Boolean);
        return `<tr${i ? '' : ' class="mejor"'}><th scope="row">${o.web ? `<a href="${esc(o.web)}" target="_blank" rel="noopener">${esc(nombre(o))}</a>` : esc(nombre(o))}<small>${notas.map(esc).join(' · ')}</small></th><td>${pc(y.tna)}</td><td><strong>${$(y.g)}</strong></td></tr>`;
      };
      const tabla = (l, i0) => `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Dónde</th><th scope="col">TNA</th><th scope="col">Ganás</th></tr></thead><tbody>${l.map((y, i) => fila(y, i + i0)).join('')}</tbody></table></div>`;
      const bloque = (t, l, corte = 5) => l.length ? `<h3>${t}</h3>${tabla(l.slice(0, corte), l[0] === m ? 0 : 1)}${l.length > corte ? `<details class="comparar"><summary>Ver ${l.length - corte === 1 ? 'la otra' : `las otras ${l.length - corte}`}</summary>${tabla(l.slice(corte), 1)}</details>` : ''}` : '';
      const cuando = new Date(vivo.t).toLocaleString('es-AR', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' });
      return {
        principal: { l: `De lo que comparamos, lo que más rinde: ${esc(nombre(m.o))}. En ${plazo} ganás`, v: m.g },
        filas,
        html: `<div class="explicacion">${exp.map(t => `<p>${t}</p>`).join('')}</div><section class="comparador">${bloque('Billeteras y cuentas', ops.filter(y => !y.o.pf))}${bloque('Plazos fijos', ops.filter(y => y.o.pf))}
          <p class="aviso">Tasas consultadas el ${cuando}. Las de plazo fijo no traen fecha. Confirmá la tasa antes de mover la plata. ¿Tu banco no está? Escribí su tasa arriba, en “Tasa que te pagan hoy”, y la comparamos.${dias < 30 && !libre ? ' El plazo fijo no aparece porque el mínimo es de 30 días.' : ''}${vivo.sinMP ? ' Hoy no pudimos traer la tasa de Mercado Pago.' : ''}</p></section>`
      };
    },
    claves: [/(donde|que banco|que billetera|cual|quien).*(rinde|paga|conviene).*(mas|plata|guardar|poner|dejar)|rinde mas|mejor (tasa|plazo fijo|billetera)|donde (pongo|dejo|invierto|guardo)/],
    desdeTexto(h) {
      const d = h.dias || (h.meses ? h.meses * 30 : h.anios ? 365 : 0);
      return { monto: h.montos[0], dias: d ? String([7, 30, 60, 90, 180, 365].reduce((a, b) => Math.abs(b - d) < Math.abs(a - d) ? b : a)) : undefined };
    }
  });
})();
