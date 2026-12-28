/* Argentina: calculadoras por provincia.
   Los datos de cada provincia están en ar-provincias-datos.js; acá está la lógica.
   Cada calculadora se registra con id "<provincia>/<tema>" y queda en ar/<provincia>/<tema>.html */
(function () {
  'use strict';
  const C = window.Calc, $f = (n, t) => C.fmt(n, t || 'dinero', 'ar');
  const { REGIONES, FUENTES, lista } = window.DatosProvincias;
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const nac = C.paises.ar;
  const pct = n => n.toLocaleString('es-AR', { maximumFractionDigits: 2 }) + ' %';
  const mill = n => '$ ' + (n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 2 }) + ' millones';

  const ACTIVIDADES = { com: 'Comercio', prof: 'Servicios profesionales', serv: 'Otros servicios', gas: 'Restaurantes y hoteles', con: 'Construcción', ind: 'Industria' };

  /* ---------- Cuentas compartidas ---------- */
  /* Ingresos Brutos: un número, o tramos [[tope anual, alícuota], ..., [Infinity, alícuota]] */
  function tasaIIBB(p, act, anual) {
    const a = p.iibb.act[act];
    if (a == null) return null;
    return Array.isArray(a) ? a.find(t => anual <= t[0])[1] : a;
  }
  /* Sellos de una escritura. Devuelve el total, el % efectivo sobre el precio y si hubo exención */
  function sellosCasa(p, precio, valuacion, unica) {
    const c = p.casa, base = Math.max(precio, valuacion || 0);
    const a = c.t ? c.t.find(t => (c.porValuacion ? (valuacion || precio) : base) <= t[0])[1] : c.a;
    let gravado = base, alic = a, motivo = '';
    if (unica && c.unica) {
      const u = c.unica;
      if (u.a != null) { alic = u.a; motivo = 'reducida'; }
      else if (u.tope && u.excedente) { gravado = Math.max(0, base - u.tope); motivo = gravado ? 'excedente' : 'exenta'; }
      else if (!u.tope || (u.porValuacion ? (valuacion || precio) : base) <= u.tope) { gravado = 0; motivo = 'exenta'; }
    }
    const total = gravado * alic / 100 * (1 + (c.adicional || 0) / 100);
    return { total, base, alic, gravado, motivo, pct: precio ? total / precio * 100 : 0 };
  }
  /* Patente: { a } alícuota única, o { t: [[tope, fijo, %, desde]] }; si marg es falso, el % va sobre todo el valor */
  function patente(p, valor) {
    const q = p.patente;
    if (!q) return null;
    let total, alic;
    if (q.a != null) { alic = q.a; total = valor * alic / 100; }
    else {
      const i = q.t.findIndex(t => valor <= t[0]), t = q.t[i], desde = i ? q.t[i - 1][0] : 0;
      alic = t[2];
      total = q.marginal ? t[1] + (valor - desde) * alic / 100 : valor * alic / 100;
      if (q.adicional) total *= 1 + q.adicional / 100;
      if (q.tope) total = Math.min(total, valor * q.tope / 100);
    }
    return { total, alic, pct: valor ? total / valor * 100 : 0 };
  }
  const ranking = (p, tema, titulo, valor, f, nota) => {
    const filas = lista.map(q => ({ id: q.id, l: q.nombre, v: valor(q), url: `ar/${q.id}/${tema}.html` }))
      .filter(x => x.v != null && C.defs[`ar/${x.id}/${tema}`]);
    return filas.length > 2 ? { titulo, actual: p.id, filas, f, nota } : null;
  };
  /* Frase: "Es la 3.ª más cara de 24" */
  const puesto = (k, id, unidad) => {
    if (!k) return '';
    const v = k.filas.find(x => x.id === id).v, mas = k.filas.filter(x => x.v > v + 1e-9).length, menos = k.filas.filter(x => x.v < v - 1e-9).length;
    if (!mas) return `Es ${k.filas.some(x => x.id !== id && Math.abs(x.v - v) < 1e-9) ? 'de lo más caro' : 'lo más caro'} entre las ${k.filas.length} jurisdicciones que comparamos.`;
    if (!menos) return `Es ${k.filas.some(x => x.id !== id && Math.abs(x.v - v) < 1e-9) ? 'de lo más barato' : 'lo más barato'} entre las ${k.filas.length} jurisdicciones que comparamos.`;
    return `En ${mas} de las ${k.filas.length} jurisdicciones que comparamos ${unidad} más, y en ${menos}, menos.`;
  };

  /* ---------- Registro ---------- */
  const sinTilde = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function registrar(p, tema, d) {
    const nombres = [sinTilde(p.nombre)].concat(p.alias || []).map(n => new RegExp('\\b' + n.replace(/ /g, '\\s+') + '\\b'));
    const temas = d.temas;
    d.claves = [{ test: t => nombres.some(r => r.test(t)) && temas.some(r => r.test(t)) }];
    delete d.temas;
    C.registrar(Object.assign({ pais: 'ar', id: p.id + '/' + tema, tema, provincia: { id: p.id, nombre: p.nombre }, prioridad: 30, actualizado: p.revisado || '2026-12-21' }, d));
    p.calcs.push('ar/' + p.id + '/' + tema);
  }
  const fuentes = (p, k) => [].concat((p.fuentes && p.fuentes[k]) || p.ley, p.extra || []).filter((x, i, a) => x && a.findIndex(y => y.url === x.url) === i);
  const en = p => p.en || 'en ' + p.nombre;

  /* ---------- Ingresos Brutos ---------- */
  function iibb(p) {
    const acts = Object.keys(ACTIVIDADES).filter(k => p.iibb.act[k] != null);
    registrar(p, 'ingresos-brutos', {
      cat: 'impuestos',
      titulo: `Calculadora de Ingresos Brutos ${en(p)}`, tituloCorto: 'Ingresos Brutos',
      corto: 'Cuánto pagás por mes según tu actividad y lo que facturás.',
      desc: `Calculá el impuesto sobre los Ingresos Brutos ${en(p)} según tu actividad y tu facturación, con las alícuotas 2026.`,
      fuentes: fuentes(p, 'iibb'),
      ayuda: `Ingresos Brutos se paga sobre lo que facturás sin IVA, no sobre la ganancia. ${p.iibb.nota || ''} Las alícuotas son las generales de cada rubro: algunas actividades puntuales (combustibles, bebidas alcohólicas, comisiones, bancos, tabaco) tienen otra. Para tu código exacto de actividad, elegí "Otra" y escribí tu alícuota. No contempla mínimos, retenciones ni exenciones.`,
      campos: [
        { id: 'venta', label: 'Facturación del mes, sin IVA', tipo: 'dinero', valor: 5000000 },
        { id: 'act', label: 'Actividad', tipo: 'opciones', valor: acts[0] || 'otra', opciones: acts.map(k => [k, ACTIVIDADES[k]]).concat([['otra', 'Otra (escribo la alícuota)']]) },
        { id: 'propia', label: 'Tu alícuota, si elegiste "Otra"', tipo: 'pct', valor: p.iibb.general || 3 }
      ],
      calcular(v) {
        if (!(v.venta > 0)) return { error: 'Ingresá cuánto facturaste en el mes.' };
        const anual = v.venta * 12, otra = v.act === 'otra';
        const a = otra ? v.propia : tasaIIBB(p, v.act, anual);
        if (!(a >= 0)) return { error: 'Escribí la alícuota de tu actividad.' };
        const mes = v.venta * a / 100, tr = !otra && p.iibb.act[v.act];
        const k = otra ? null : ranking(p, 'ingresos-brutos', 'Comparar con otras provincias', q => { const t = tasaIIBB(q, v.act, anual); return t == null ? null : v.venta * t / 100; }, 'dinero', 'Misma actividad y facturación en cada provincia, con su alícuota general. Solo aparecen las provincias donde confirmamos la alícuota de ese rubro. En algunas solo hay dato para empresas grandes, y un negocio chico puede pagar menos.');
        const ex = [a === 0 ? `Con esa actividad y esa facturación <strong>no pagás Ingresos Brutos</strong> ${en(p)}: la alícuota es 0 %.`
          : `De cada $ 1.000 que facturás, <strong>$ ${(a * 10).toLocaleString('es-AR', { maximumFractionDigits: 1 })} van a Ingresos Brutos</strong>. Sobre ${$f(v.venta)} son ${$f(mes)} en el mes. ${puesto(k, p.id, 'se paga')}`];
        if (Array.isArray(tr)) {
          const i = tr.findIndex(t => anual <= t[0]);
          ex.push(`La alícuota depende de lo que facturás por año. Con unos ${mill(anual)} anuales te toca ${pct(a)}. ${i < tr.length - 1 ? `Si pasás los ${mill(tr[i][0])}, sube a ${pct(tr[i + 1][1])}.` : 'Es el tramo más alto.'} La provincia mira los ingresos del año anterior.`);
        }
        ex.push('Si sos monotributista, puede que pagues un importe fijo por el régimen simplificado en vez de esta alícuota.');
        return {
          principal: { l: 'Ingresos Brutos del mes', v: mes },
          filas: [{ l: 'Alícuota', v: a, f: 'pct' }, { l: 'Facturación del mes', v: v.venta }, { l: 'Te queda después del impuesto', v: v.venta - mes }, { l: 'En un año, con la misma facturación', v: mes * 12 }],
          ranking: k, explicacion: ex
        };
      },
      temas: [/ingresos? brutos?|iibb/],
      desdeTexto(h) { return { venta: h.montos[0], act: acts.find(k => ({ com: /comerci|negocio|vend|kiosco|tienda/, gas: /restaurant|bar|hotel|gastro/, con: /construc|obra/, ind: /industri|fabric/, prof: /profesional|abogad|contador|arquitect|medic/ }[k] || /^$/).test(h.texto)) }; }
    });
  }

  /* ---------- Monotributo + Ingresos Brutos simplificado ---------- */
  function simplificado(p) {
    const s = p.simplificado, mono = nac.datos.monotributo;
    const cuota = (q, i, venta, anual) => {
      const r = q.simplificado;
      if (!r) return null;
      if (r.topes) { const j = r.topes.findIndex(t => anual <= t); return j < 0 ? null : r.m[j]; }
      return (venta && r.venta ? r.venta : r.m)[i];
    };
    registrar(p, 'monotributo', {
      cat: 'impuestos',
      titulo: `Monotributo con Ingresos Brutos ${en(p)}`, tituloCorto: 'Monotributo con Ingresos Brutos',
      corto: 'La cuota nacional más la parte provincial, según tu categoría.',
      desc: `Cuánto paga por mes un monotributista ${en(p)}: la cuota nacional de ARCA más el importe fijo de Ingresos Brutos de la provincia.`,
      fuentes: fuentes(p, 'simplificado').concat({ t: 'ARCA, categorías del monotributo', url: 'https://www.afip.gob.ar/monotributo/categorias.asp' }),
      ayuda: `Buscamos tu categoría según lo que facturaste en los últimos 12 meses y sumamos la cuota nacional (impuesto, jubilación y obra social) y el importe fijo provincial. ${s.nota || ''} No incluye tasas municipales ni bonificaciones por pago en término o categoría baja.`,
      campos: [
        { id: 'facturacion', label: 'Lo que facturás', tipo: 'dinero', valor: 20000000 },
        { id: 'periodo', label: 'Ese monto es…', tipo: 'opciones', valor: 'anual', opciones: [['anual', 'De los últimos 12 meses'], ['mensual', 'Por mes, en promedio']] },
        { id: 'actividad', label: 'Actividad', tipo: 'opciones', valor: 'servicios', opciones: [['servicios', 'Servicios'], ['venta', 'Venta de cosas']] }
      ],
      calcular(v) {
        if (!(v.facturacion >= 0)) return { error: 'Ingresá cuánto facturás.' };
        const anual = v.periodo === 'mensual' ? v.facturacion * 12 : v.facturacion, venta = v.actividad === 'venta';
        const i = mono.findIndex(c => anual <= c[1]);
        if (i < 0) return { error: `Con ${$f(anual)} por año superás el tope del monotributo (${$f(mono[mono.length - 1][1])}). Pasarías al régimen general y pagarías Ingresos Brutos con alícuota.` };
        const c = mono[i], nacional = (venta ? c[3] : c[2]) + c[4] + c[5], prov = cuota(p, i, venta, anual);
        const k = ranking(p, 'monotributo', 'Comparar la parte provincial con otras provincias', q => cuota(q, i, venta, anual), 'dinero', 'Importe fijo mensual de Ingresos Brutos para la misma categoría, en las provincias que tienen régimen simplificado y publicamos.');
        const ex = [`Estás en la <strong>categoría ${c[0]}</strong>. Pagás ${$f(nacional)} de monotributo nacional y ${$f(prov)} de Ingresos Brutos ${en(p)}: <strong>${$f(nacional + prov)} por mes</strong>. ${puesto(k, p.id, 'la parte provincial cuesta')}`];
        if (i < mono.length - 1) ex.push(`Si pasás los ${$f(c[1])} al año subís a la categoría ${mono[i + 1][0]}, y la parte provincial pasaría a ${$f(cuota(p, i + 1, venta, c[1] + 1))}.`);
        return {
          principal: { l: `Total por mes · categoría ${c[0]}`, v: nacional + prov },
          filas: [{ l: 'Monotributo nacional', v: nacional }, { l: 'Ingresos Brutos provincial', v: prov }, { l: 'Tope anual de la categoría', v: c[1] }, { l: 'Total en un año', v: (nacional + prov) * 12 }],
          barra: [{ l: 'Nacional', v: nacional, c: '#4fc1c6' }, { l: 'Provincial', v: prov, c: '#f7e463' }],
          ranking: k, explicacion: ex
        };
      },
      temas: [/monotribut|simplificad/],
      desdeTexto(h) { return { facturacion: h.montos[0], periodo: h.mensual ? 'mensual' : undefined, actividad: /vend|venta|comerci/.test(h.texto) ? 'venta' : undefined }; }
    });
  }

  /* ---------- Sellos al comprar una casa ---------- */
  function escritura(p) {
    const c = p.casa, u = c.unica;
    registrar(p, 'sellos-escritura', {
      cat: 'impuestos',
      titulo: `Impuesto de sellos al comprar una casa ${en(p)}`, tituloCorto: 'Sellos al comprar una casa',
      corto: 'El impuesto al escriturar y cuánto paga cada parte.',
      desc: `Calculá el impuesto de sellos de la compraventa de un inmueble ${en(p)} y cuánto les toca al comprador y al vendedor.`,
      fuentes: fuentes(p, 'casa'),
      ayuda: `Se calcula sobre el precio de la escritura o la valuación fiscal, lo que sea mayor. ${c.nota || ''} Lo habitual es pagarlo por mitades, pero se puede pactar otra cosa. No incluye honorarios del escribano, inscripción en el registro ni impuestos nacionales.`,
      campos: [
        { id: 'precio', label: 'Precio de la escritura', tipo: 'dinero', valor: 100000000, nota: 'Si es en dólares, pasalo a pesos al tipo de cambio del día.' },
        { id: 'valuacion', label: 'Valuación fiscal', tipo: 'dinero', valor: 0, nota: 'Dejala en 0 si no la sabés.' }
      ].concat(u ? [{ id: 'unica', label: u.label || '¿Es vivienda única y permanente?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']], nota: u.nota }] : [])
        .concat([{ id: 'reparto', label: 'Parte que paga el comprador', tipo: 'pct', valor: 50 }]),
      calcular(v) {
        if (!(v.precio > 0)) return { error: 'Ingresá el precio de la propiedad.' };
        const unica = v.unica === 'si', r = sellosCasa(p, v.precio, v.valuacion || 0, unica);
        const parte = Math.min(100, Math.max(0, isFinite(v.reparto) ? v.reparto : 50)) / 100;
        const k = ranking(p, 'sellos-escritura', 'Comparar con las 24 jurisdicciones', q => sellosCasa(q, v.precio, 0, false).total, 'dinero', 'Misma propiedad en cada provincia, sin beneficios por vivienda única.');
        const ex = [];
        if (r.motivo === 'exenta') ex.push(`Por ser ${u.que || 'vivienda única y permanente'}${u.tope ? ` y no superar ${$f(u.tope)}${u.porValuacion ? ' de valuación fiscal' : ''}` : ''}, <strong>no pagás sellos</strong>. ${u.requisito || 'Tenés que acreditarlo ante el escribano.'}`);
        else if (r.total === 0) ex.push(`${p.nombre} cobra <strong>0 % de sellos</strong> en la compraventa de inmuebles.`);
        else {
          ex.push(`${r.motivo === 'excedente' ? `Por ser vivienda única, los primeros ${$f(u.tope)} están exentos y pagás ${pct(r.alic)} sobre los ${$f(r.gravado)} que quedan` : `La alícuota es ${pct(r.alic)}${c.adicional ? ` más un adicional del ${c.adicional} % sobre el impuesto` : ''}, sobre ${$f(r.base)}`}: <strong>${$f(r.total)}</strong> en total. ${unica ? '' : puesto(k, p.id, 'se paga')}`);
          ex.push(`Con el reparto que pusiste, el comprador paga ${$f(r.total * parte)} y el vendedor ${$f(r.total * (1 - parte))}.`);
        }
        if (r.base > v.precio) ex.push('Usamos la valuación fiscal porque es mayor que el precio.');
        return {
          principal: { l: 'Impuesto de sellos total', v: r.total },
          filas: [{ l: 'Paga el comprador', v: r.total * parte }, { l: 'Paga el vendedor', v: r.total * (1 - parte) }, { l: 'Base del cálculo', v: r.base }, { l: 'Sobre el precio, representa', v: r.pct, f: 'pct' }],
          ranking: k, explicacion: ex
        };
      },
      temas: [/(sello|escritur|impuesto).*(casa|depto|departamento|inmueble|propiedad|terreno|escritur)|escritur|(comprar?|compro).*(casa|depto|departamento|propiedad)/],
      desdeTexto(h) { return { precio: h.montos[0], unica: u && /vivienda unica|unica vivienda|primera/.test(h.texto) ? 'si' : undefined }; }
    });
  }

  /* ---------- Sellos al transferir un auto ---------- */
  function auto(p) {
    const a = p.auto, tipos = [['u', 'Usado']];
    if (a.n != null) tipos.push(['n', '0 km']);
    if (a.ag != null) tipos.push(['ag', a.agLabel || 'Usado, de agencia']);
    registrar(p, 'transferencia-auto', {
      cat: 'impuestos',
      titulo: `Sellos por transferir un auto ${en(p)}`, tituloCorto: 'Sellos al transferir un auto',
      corto: 'El impuesto provincial al comprar un auto usado o 0 km.',
      desc: `Calculá el impuesto de sellos al comprar o transferir un auto o una moto ${en(p)}.`,
      fuentes: fuentes(p, 'auto'),
      ayuda: `Se paga al inscribir el auto en el registro, sobre el precio o el valor de la tabla oficial de la DNRPA, lo que sea mayor. ${a.nota || ''} Es solo el impuesto provincial: aparte se paga el arancel del registro, los formularios y la verificación policial.`,
      campos: [
        { id: 'precio', label: 'Precio del auto', tipo: 'dinero', valor: 15000000 },
        { id: 'tabla', label: 'Valor de la tabla de la DNRPA', tipo: 'dinero', valor: 0, nota: 'Dejalo en 0 si no lo sabés.' }
      ].concat(tipos.length > 1 ? [{ id: 'tipo', label: '¿Qué auto es?', tipo: 'opciones', valor: 'u', opciones: tipos }] : []),
      calcular(v) {
        if (!(v.precio > 0)) return { error: 'Ingresá el precio del auto.' };
        const t = v.tipo || 'u', base = Math.max(v.precio, v.tabla || 0), total = base * a[t] / 100;
        const k = ranking(p, 'transferencia-auto', 'Comparar con otras provincias', q => q.auto && q.auto[t] != null ? base * q.auto[t] / 100 : null, 'dinero', 'Mismo auto en cada provincia. Importa dónde queda radicado el vehículo.');
        return {
          principal: { l: 'Impuesto de sellos', v: total },
          filas: [{ l: 'Alícuota', v: a[t], f: 'pct' }, { l: 'Base del cálculo', v: base }, { l: 'Auto más sellos', v: v.precio + total }],
          ranking: k,
          explicacion: [total ? `${p.nombre} cobra ${pct(a[t])} sobre ${$f(base)}: <strong>${$f(total)}</strong>. ${puesto(k, p.id, 'se paga')}` : `${p.nombre} <strong>no cobra sellos</strong> en este caso.`]
            .concat(base > v.precio ? ['Usamos el valor de la tabla porque es mayor que el precio.'] : [])
        };
      },
      temas: [/transfer|sello.*(auto|moto|camioneta)|(auto|moto|camioneta).*sello|(comprar?|compro).*(auto|moto|camioneta)|0 ?km/],
      desdeTexto(h) { return { precio: h.montos[0], tipo: a.n != null && /0 ?km|cero/.test(h.texto) ? 'n' : undefined }; }
    });
  }

  /* ---------- Sellos de un alquiler ---------- */
  function alquiler(p) {
    const q = p.alquiler;
    const regla = destino => (destino === 'com' ? q.com : q.viv);
    registrar(p, 'sellado-alquiler', {
      cat: 'impuestos',
      titulo: `Sellado de un contrato de alquiler ${en(p)}`, tituloCorto: 'Sellado de alquiler',
      corto: 'Cuánto cuesta sellar el contrato de una vivienda o un local.',
      desc: `Calculá cuánto se paga de impuesto de sellos por un contrato de alquiler ${en(p)}, para vivienda o para un local.`,
      fuentes: fuentes(p, 'alquiler'),
      ayuda: `Se calcula sobre el total del contrato: alquiler mensual por la cantidad de meses. ${q.nota || ''} Si el contrato tiene aumentos por índice, se toma el valor inicial o el que indique el organismo. Lo habitual es pagarlo por mitades.`,
      campos: [
        { id: 'mes', label: 'Alquiler por mes', tipo: 'dinero', valor: 700000 },
        { id: 'meses', label: 'Duración del contrato', tipo: 'num', u: 'meses', valor: 24 },
        { id: 'destino', label: '¿Para qué es?', tipo: 'opciones', valor: 'viv', opciones: [['viv', 'Vivienda'], ['com', 'Local, oficina u otro']] }
      ].concat(q.viv.unica ? [{ id: 'unica', label: q.viv.unica.label, tipo: 'opciones', valor: 'si', opciones: [['si', 'Sí'], ['no', 'No']], nota: q.viv.unica.nota }] : []),
      calcular(v) {
        if (!(v.mes > 0) || !(v.meses > 0)) return { error: 'Ingresá el alquiler y los meses.' };
        const r = regla(v.destino), total = v.mes * v.meses;
        let alic = r.a, motivo = '';
        if (v.destino === 'viv' && r.unica && v.unica !== 'no') { alic = r.unica.a; motivo = r.unica.motivo; }
        else if (r.exMes && v.mes <= r.exMes) { alic = 0; motivo = `porque el alquiler no supera ${$f(r.exMes)} por mes`; }
        else if (r.exAnual && v.mes * 12 <= r.exAnual) { alic = 0; motivo = `porque no supera ${$f(r.exAnual)} por año`; }
        else if (!alic) motivo = r.motivo || '';
        const gravado = r.libreAnual ? Math.max(0, v.mes * 12 - r.libreAnual) * v.meses / 12 : total;
        if (alic && !gravado) motivo = `porque no supera ${$f(r.libreAnual)} por año`;
        const imp = gravado * alic / 100 * (1 + (q.adicional || 0) / 100);
        return {
          principal: { l: 'Impuesto de sellos total', v: imp },
          filas: [{ l: 'Mitad del inquilino', v: imp / 2 }, { l: 'Mitad del dueño', v: imp / 2 }, { l: 'Total del contrato', v: total }, { l: 'Alícuota', v: alic * (1 + (q.adicional || 0) / 100), f: 'pct' }],
          explicacion: [imp ? `El contrato suma ${$f(total)} en ${v.meses} meses.${gravado < total ? ` Los primeros ${$f(r.libreAnual)} de cada año están exentos: se paga sobre ${$f(gravado)}.` : ''} Con ${pct(alic * (1 + (q.adicional || 0) / 100))}, el sellado cuesta <strong>${$f(imp)}</strong>: si van a medias, ${$f(imp / 2)} cada uno.`
            : `Este contrato <strong>no paga sellos</strong> ${en(p)}${motivo ? ' ' + motivo : ''}.`]
        };
      },
      temas: [/alquil|sellado.*contrato|locacion/],
      desdeTexto(h) { return { mes: h.montos[0], meses: h.meses || (h.anios ? h.anios * 12 : undefined), destino: /local|comerci|oficina/.test(h.texto) ? 'com' : undefined }; }
    });
  }

  /* ---------- Patente ---------- */
  function patentes(p) {
    const q = p.patente;
    registrar(p, 'patente', {
      cat: 'impuestos',
      titulo: q.ciudad ? `Calculadora de patente en ${q.ciudad}, ${p.nombre}` : `Calculadora de patente ${en(p)}`, tituloCorto: q.ciudad ? `Patente en ${q.ciudad}` : 'Patente del auto',
      corto: 'Cuánto se paga por año según el valor del auto.',
      desc: q.ciudad ? `En ${p.nombre} la patente la cobra cada municipio. Calculá la de ${q.ciudad} o escribí la alícuota de tu ciudad.` : `Calculá la patente anual de un auto ${en(p)} según su valuación, con las alícuotas 2026.`,
      fuentes: fuentes(p, 'patente'),
      ayuda: `Se calcula sobre la valuación fiscal del auto, que suele salir de la tabla de la DNRPA. ${q.nota || ''} No contempla topes de aumento, descuentos por pago anual ni bonificaciones, así que tu boleta puede ser menor.`,
      campos: [{ id: 'valor', label: 'Valuación del auto', tipo: 'dinero', valor: 25000000 }]
        .concat(q.ciudad ? [{ id: 'propia', label: 'Alícuota del municipio', tipo: 'pct', valor: q.a, nota: `En ${q.ciudad} es ${pct(q.a)}. Cambiala si vivís en otra ciudad.` }] : [])
        .concat(q.modelos ? [{ id: 'modelo', label: '¿Qué vehículo es?', tipo: 'opciones', valor: q.modelos[0][0], opciones: q.modelos.map(m => [m[0], m[1]]) }] : [])
        .concat([{ id: 'cuotas', label: 'Cuotas en el año', tipo: 'opciones', valor: q.cuotas || 6, opciones: [[1, '1'], [4, '4'], [5, '5'], [6, '6'], [10, '10'], [12, '12']] }]),
      calcular(v) {
        if (!(v.valor > 0)) return { error: 'Ingresá la valuación del auto.' };
        const fija = q.modelos ? (q.modelos.find(m => m[0] === v.modelo) || q.modelos[0])[2] : q.ciudad && v.propia >= 0 ? v.propia : null;
        const r = fija != null ? { total: v.valor * fija / 100, alic: fija, pct: fija } : patente(p, v.valor);
        const k = ranking(p, 'patente', 'Comparar con otras provincias', x => { const y = patente(x, v.valor); return y && y.total; }, 'dinero', 'Mismo auto en cada provincia, sin descuentos. En Chubut, Neuquén y Tierra del Fuego usamos una ciudad de referencia.');
        const ex = [`Por un auto valuado en ${$f(v.valor)} pagás <strong>${$f(r.total)} al año</strong>, el ${pct(r.pct)} de su valor. ${puesto(k, p.id, 'se paga')}`];
        if (q.t) {
          const i = q.t.findIndex(t => v.valor <= t[0]);
          ex.push(q.marginal && i ? `La escala es progresiva: un importe fijo de ${$f(q.t[i][1])} más el ${pct(r.alic)} sobre lo que pasa de ${$f(q.t[i - 1][0])}.`
            : i < q.t.length - 1 ? `La alícuota depende del valor: hasta ${$f(q.t[i][0])} es ${pct(r.alic)}, y después sube a ${pct(q.t[i + 1][2])}.` : `Es el tramo más alto de la escala, ${pct(r.alic)}.`);
        }
        return {
          principal: { l: 'Patente por año', v: r.total },
          filas: [{ l: `En ${v.cuotas} cuota${v.cuotas > 1 ? 's' : ''} de`, v: r.total / v.cuotas }, { l: 'Por mes, en promedio', v: r.total / 12 }, { l: 'Sobre el valor del auto', v: r.pct, f: 'pct' }],
          ranking: k, explicacion: ex
        };
      },
      temas: [/patente|impuesto automotor|automotor/],
      desdeTexto(h) { return { valor: h.montos[0] }; }
    });
  }

  /* ---------- Tasa de justicia ---------- */
  function justicia(p) {
    const j = p.justicia;
    const casos = [['monto', 'Reclamo de dinero', j.a]].concat(j.suc != null ? [['suc', 'Sucesión', j.suc]] : [], j.otros || []);
    registrar(p, 'tasa-de-justicia', {
      cat: 'impuestos',
      titulo: `Tasa de justicia ${en(p)}`, tituloCorto: 'Tasa de justicia',
      corto: 'Cuánto hay que pagar para iniciar un juicio.',
      desc: `Calculá la tasa de justicia para iniciar un juicio en los tribunales de ${p.de}, según el monto del reclamo.`,
      fuentes: fuentes(p, 'justicia'),
      ayuda: `Se calcula sobre el monto del juicio. ${j.nota || ''} Los reclamos laborales del trabajador, los de alimentos y quienes tienen beneficio de litigar sin gastos no la pagan por adelantado. Al terminar, suele quedar a cargo de quien pierde. No incluye honorarios de abogados ni aportes a sus cajas.`,
      campos: [{ id: 'monto', label: 'Monto del juicio', tipo: 'dinero', valor: 10000000 }]
        .concat(casos.length > 1 ? [{ id: 'tipo', label: 'Tipo de juicio', tipo: 'opciones', valor: 'monto', opciones: casos.map(c => [c[0], c[1]]) }] : []),
      calcular(v) {
        if (!(v.monto > 0)) return { error: 'Ingresá el monto del juicio.' };
        const c = casos.find(x => x[0] === v.tipo) || casos[0], min = j.min && c[0] === 'monto' ? j.min : 0;
        const t = Math.max(v.monto * c[2] / 100, min) + (j.fijo || 0);
        return {
          principal: { l: 'Tasa de justicia', v: t },
          filas: [{ l: 'Alícuota', v: c[2], f: 'pct' }].concat(j.fijo ? [{ l: 'Derecho de inicio', v: j.fijo }] : [], min ? [{ l: 'Mínimo', v: min }] : []),
          explicacion: [`Para iniciar este juicio ${en(p)} hay que pagar <strong>${$f(t)}</strong>: ${v.monto * c[2] / 100 < min ? 'es el mínimo' : `el ${pct(c[2])} de ${$f(v.monto)}`}${j.fijo ? `, más ${$f(j.fijo)} de derecho de inicio` : ''}. Si ganás, normalmente la recuperás de la otra parte.`]
        };
      },
      temas: [/tasa de justicia|juicio|demanda|sucesion/],
      desdeTexto(h) { return { monto: h.montos[0], tipo: j.suc != null && /sucesion|herencia/.test(h.texto) ? 'suc' : undefined }; }
    });
  }

  /* ---------- Buenos Aires: impuesto a la herencia ---------- */
  function herencia(p) {
    const h0 = p.herencia;
    registrar(p, 'impuesto-herencia', {
      cat: 'impuestos',
      titulo: 'Impuesto a la herencia en la Provincia de Buenos Aires', tituloCorto: 'Impuesto a la herencia',
      corto: 'Si tenés que pagarlo y cuánto, por heredar o recibir una donación.',
      desc: 'Calculá el impuesto a la transmisión gratuita de bienes de la Provincia de Buenos Aires, que se paga al recibir una herencia o una donación.',
      fuentes: fuentes(p, 'herencia'),
      ayuda: 'Cada heredero paga por lo que recibe, si supera el mínimo exento. Es para padres, hijos y cónyuge: otros parientes y extraños pagan alícuotas más altas. La vivienda única familiar puede quedar exenta.',
      campos: [
        { id: 'total', label: 'Valor total de la herencia o donación', tipo: 'dinero', valor: 200000000 },
        { id: 'parte', label: 'Porcentaje que recibís vos', tipo: 'pct', valor: 50 }
      ],
      calcular(v) {
        if (!(v.total > 0) || !(v.parte > 0)) return { error: 'Ingresá el valor y tu parte.' };
        const mio = v.total * Math.min(100, v.parte) / 100;
        if (mio <= h0.minimo) return { principal: { l: 'Impuesto a pagar', v: 0 }, filas: [{ l: 'Lo que recibís', v: mio }, { l: 'Mínimo exento', v: h0.minimo }], explicacion: [`Recibís ${$f(mio)}, menos que el mínimo exento de ${$f(h0.minimo)}. <strong>No pagás este impuesto</strong>.`] };
        const i = h0.t.findIndex(t => mio <= t[0]), t = h0.t[i], desde = i ? h0.t[i - 1][0] : 0;
        const imp = t[1] + (mio - desde) * t[2] / 100;
        return { principal: { l: 'Impuesto a pagar', v: imp }, filas: [{ l: 'Lo que recibís', v: mio }, { l: 'Te queda', v: mio - imp }, { l: 'Sobre lo que recibís', v: imp / mio * 100, f: 'pct' }], explicacion: [`Recibís ${$f(mio)} y superás el mínimo exento de ${$f(h0.minimo)}. Pagás <strong>${$f(imp)}</strong>.`] };
      },
      temas: [/herencia|herede|heredar|donacion/],
      desdeTexto(h) { return { total: h.montos[0], parte: h.pct || undefined }; }
    });
  }

  /* ---------- Patagonia: Ganancias con deducciones 22 % más altas ---------- */
  function gananciasPatagonia() {
    C.registrar({
      pais: 'ar', id: 'ganancias-patagonia', prioridad: 7, actualizado: '2026-12-21',
      cat: 'impuestos',
      titulo: 'Ganancias en la Patagonia y La Pampa', tituloCorto: 'Ganancias con zona patagónica',
      corto: 'Cuánto te retienen con las deducciones aumentadas un 22 %.',
      desc: 'Estimá el impuesto a las Ganancias si trabajás en Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego o La Pampa, donde las deducciones personales son un 22 % más altas.',
      fuentes: [FUENTES.patagonia, { t: 'ARCA, escala art. 94 (2026)', url: 'https://www.afip.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/declaracion-jurada/documentos/Tabla-Art-94-LIG-liquidacion-anual-y-final-2026.pdf' }],
      ayuda: `Usa la misma cuenta que la calculadora nacional de Ganancias, pero con las deducciones personales aumentadas un 22 %, como corresponde a quienes trabajan en la zona patagónica. Es un promedio mensual del impuesto anual, sin deducciones extra como alquiler o prepaga.`,
      campos: [
        { id: 'sueldo', label: 'Sueldo bruto mensual', tipo: 'dinero', valor: 5000000 },
        { id: 'conyuge', label: '¿Tenés cónyuge o conviviente a cargo?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']] },
        { id: 'hijos', label: 'Hijos menores a cargo', tipo: 'num', valor: 0 }
      ],
      calcular(v) {
        if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo bruto.' };
        const con = v.conyuge === 'si', hijos = Math.max(0, Math.round(v.hijos || 0));
        const g = nac.ganancias(v.sueldo, con, hijos, 1.22), n = nac.ganancias(v.sueldo, con, hijos);
        const ahorro = (n.impuesto - g.impuesto) / 12;
        return {
          principal: { l: 'Ganancias por mes (promedio)', v: g.impuesto / 12 },
          filas: [{ l: 'Sin zona patagónica pagarías', v: n.impuesto / 12 }, { l: 'Ahorro por mes', v: ahorro }, { l: 'Deducciones personales del año', v: g.deducciones }, { l: 'Impuesto del año', v: g.impuesto }],
          explicacion: [g.impuesto > 0 ? `Pagás unos <strong>${$f(g.impuesto / 12)} por mes</strong>. Por trabajar en zona patagónica te ahorrás ${$f(ahorro)} por mes.` : `Con ese sueldo <strong>no pagás Ganancias</strong> en la zona patagónica.${ahorro > 0 ? ` En el resto del país te descontarían unos ${$f(ahorro)} por mes.` : ''}`]
        };
      },
      claves: [{ test: t => /ganancias|cuarta categoria/.test(t) && /patagoni|neuquen|rio negro|chubut|santa cruz|tierra del fuego|la pampa/.test(t) }],
      desdeTexto(h) { return { sueldo: h.montos[0], conyuge: h.conyuge ? 'si' : undefined, hijos: h.hijos || undefined }; }
    });
  }

  C.provincias = { lista, por, REGIONES, ACTIVIDADES, tasaIIBB, sellosCasa, patente, pct };
  C.zonas = Object.assign(C.zonas || {}, { ar: C.provincias });
  gananciasPatagonia();
  for (const p of lista) {
    p.calcs = [];
    iibb(p);
    if (p.simplificado) simplificado(p);
    escritura(p);
    if (p.alquiler) alquiler(p);
    if (p.auto) auto(p);
    if (p.patente) patentes(p);
    if (p.justicia) justicia(p);
    if (p.herencia) herencia(p);
    if (p.patagonia) p.calcs.push('ar/ganancias-patagonia'); // una sola página para las seis provincias
  }
})();
