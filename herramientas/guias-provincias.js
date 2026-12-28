/* Texto fijo de las páginas de provincias (lo lee Google): se arma con los mismos datos
   que usan las calculadoras, así nunca queda desfasado. Los ejemplos salen de calcular()
   con los valores con los que abre cada calculadora. */
'use strict';

module.exports = function (C) {
  const P = C.provincias, $f = n => C.fmt(n, 'dinero', 'ar').replace(/,00$/, '');
  const pct = P.pct, limpio = s => String(s).replace(/<[^>]+>/g, '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const T = require('./provincias-textos.js')(C);
  const en = p => p.en || 'en ' + p.nombre;
  const tabla = (cab, filas) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const tramo = (t, i, a) => t[0] === Infinity ? `Más de ${$f(a[i - 1][0])}` : `Hasta ${$f(t[0])}`;
  const ejemplo = d => {
    const v = Object.fromEntries(d.campos.map(c => [c.id, c.valor]));
    return limpio(d.calcular(v).explicacion[0]);
  };

  /* Por tema: intro, tabla de valores y preguntas */
  const TEMAS = {
    'ingresos-brutos': (p) => {
      const filas = [];
      for (const [k, a] of Object.entries(p.iibb.act)) {
        if (Array.isArray(a)) a.forEach((t, i) => filas.push([P.ACTIVIDADES[k], `${tramo(t, i, a)} al año`, pct(t[1])]));
        else filas.push([P.ACTIVIDADES[k], 'Cualquier facturación', pct(a)]);
      }
      const escalonada = Object.values(p.iibb.act).some(Array.isArray);
      return {
        h: `Alícuotas de Ingresos Brutos ${en(p)}`,
        intro: `Ingresos Brutos es el impuesto provincial que paga todo el que vende algo o cobra por un servicio. Se calcula sobre la facturación sin IVA, haya o no ganancia. ${p.iibb.nota || ''}`,
        t: tabla(['Actividad', 'Facturación', 'Alícuota'], filas),
        faq: [
          [`¿Cuánto se paga de Ingresos Brutos ${en(p)}?`, escalonada ? `Depende de la actividad y de cuánto facturás por año. Para un comercio con $ 60 millones anuales, la alícuota es ${pct(P.tasaIIBB(p, 'com', 60e6))}.` : `Depende de la actividad. Para comercio, la alícuota es ${pct(P.tasaIIBB(p, 'com', 60e6))} de la facturación sin IVA.`],]
      };
    },
    monotributo: (p) => {
      const s = p.simplificado, letras = 'ABCDEFGHIJK'.split(''), mono = C.paises.ar.datos.monotributo;
      return {
        h: `Importe mensual de Ingresos Brutos ${en(p)}`,
        intro: `Los monotributistas de ${p.de} pueden pagar Ingresos Brutos con un importe fijo por mes, que depende de lo que facturaron en el último año. Se suma a la cuota nacional del monotributo. ${s.nota || ''}`,
        t: s.topes ? tabla(['Facturación anual hasta', 'Por mes'], s.topes.map((t, i) => [$f(t), $f(s.m[i])]))
          : tabla(['Categoría', 'Facturación anual hasta'].concat(s.venta ? ['Servicios, por mes', 'Venta, por mes'] : ['Por mes']), letras.map((l, i) => [l, $f(mono[i][1]), $f(s.m[i])].concat(s.venta ? [$f(s.venta[i])] : []))),
        faq: [
          [`¿Cuánto paga un monotributista ${en(p)}?`, `La parte provincial va de ${$f(s.m[0])} a ${$f(s.m[s.m.length - 1])} por mes. A eso se suma la cuota nacional de la categoría.`],]
      };
    },
    'sellos-escritura': (p) => {
      const c = p.casa, u = c.unica, al = c.t ? c.t.map((t, i, a) => [tramo(t, i, a), pct(t[1])]) : [['Compraventa de un inmueble', pct(c.a * (1 + (c.adicional || 0) / 100))]];
      if (u) al.push([u.a != null ? 'Vivienda única o económica' : u.que ? 'Primera venta de una vivienda nueva' : `Vivienda única${u.tope ? `, hasta ${$f(u.tope)}${u.porValuacion ? ' de valuación fiscal' : ''}` : ''}`, u.a != null ? pct(u.a) : 'Exenta']);
      return {
        h: `Alícuotas de sellos para inmuebles ${en(p)}`,
        intro: c.a === 0 ? `${p.nombre} no cobra impuesto de sellos en la compraventa de inmuebles.` : `Al escriturar una propiedad ${en(p)} se paga el impuesto de sellos sobre el precio o la valuación fiscal, lo que sea mayor. El escribano lo retiene y lo deposita. ${c.nota || ''}`,
        t: tabla(['Caso', 'Alícuota total'], al),
        faq: [
          [`¿Cuánto se paga de sellos por una casa de $ 100 millones ${en(p)}?`, `${$f(P.sellosCasa(p, 100e6).total)} entre las dos partes, sin beneficio por vivienda única.`]]
      };
    },
    'transferencia-auto': (p) => {
      const a = p.auto, f = [['Auto usado', pct(a.u)]];
      if (a.ag != null) f.push([a.agLabel || 'Usado, con factura de agencia', pct(a.ag)]);
      if (a.n != null) f.push(['0 km', pct(a.n)]);
      return {
        h: `Alícuotas de sellos para autos ${en(p)}`,
        intro: `Cuando se inscribe un auto a nombre del comprador, la provincia donde queda radicado cobra el impuesto de sellos. ${a.nota || ''}`,
        t: tabla(['Vehículo', 'Alícuota'], f),
        faq: [
          [`¿Cuánto se paga de sellos por un auto usado de $ 15 millones ${en(p)}?`, `${$f(15e6 * a.u / 100)}, si la tabla de la DNRPA no le pone un valor más alto. El arancel del registro va aparte.`]]
      };
    },
    'sellado-alquiler': (p) => {
      const q = p.alquiler, k = 1 + (q.adicional || 0) / 100, f = [['Vivienda', pct(q.viv.a * k)]];
      if (q.viv.unica) f.push([q.viv.unica.label.replace(/[¿?]/g, ''), pct(q.viv.unica.a)]);
      if (q.viv.exMes) f.push([`Hasta ${$f(q.viv.exMes)} por mes`, 'Exento']);
      f.push(['Local, oficina u otro', pct(q.com.a * k)]);
      if (q.com.libreAnual) f.push([`Local, primeros ${$f(q.com.libreAnual)} al año`, 'Exento']);
      return {
        h: `Cuánto cuesta sellar un alquiler ${en(p)}`,
        intro: q.viv.a === 0 && q.com.a === 0 ? `${p.nombre} no cobra impuesto de sellos en los contratos de alquiler.` : `El sellado se calcula sobre todo lo que se va a pagar durante el contrato: el alquiler mensual por la cantidad de meses. ${q.nota || ''}`,
        t: tabla(['Contrato', 'Alícuota'], f),
        faq: [[`¿Cuánto sale sellar un alquiler de vivienda de $ 600.000 por mes ${en(p)}?`, T.CMP['sellado-alquiler'].v(p) ? `${$f(T.CMP['sellado-alquiler'].v(p))} por un contrato de 24 meses. Si se paga por mitades, son ${$f(T.CMP['sellado-alquiler'].v(p) / 2)} para cada parte.` : 'Nada: con ese importe el contrato de vivienda no paga impuesto de sellos.']]
      };
    },
    patente: (p) => {
      const q = p.patente, ej = [5e6, 10e6, 25e6, 50e6, 80e6];
      return {
        h: q.ciudad ? `Cuánto se paga de patente en ${q.ciudad}` : `Cuánto se paga de patente ${en(p)}`,
        intro: `${q.ciudad ? `En ${p.nombre} la patente la cobra cada municipio, así que la alícuota cambia de una ciudad a otra. Los valores de abajo son de ${q.ciudad}.` : `La patente es el impuesto anual que paga todo auto radicado ${en(p)}, según su valuación fiscal.`} ${q.nota || ''}`,
        t: tabla(['Valuación del auto', 'Patente por año', 'Sobre el valor'], ej.map(v => { const r = P.patente(p, v); return [$f(v), $f(r.total), pct(r.pct)]; })),
        faq: [
          [`¿Cuánto paga de patente un auto de $ 25 millones ${q.ciudad ? 'en ' + q.ciudad : en(p)}?`, `${$f(P.patente(p, 25e6).total)} al año, el ${pct(P.patente(p, 25e6).pct)} de su valuación.`]]
      };
    },
    'tasa-de-justicia': (p) => {
      const j = p.justicia;
      return {
        h: `Alícuotas de la tasa de justicia ${en(p)}`,
        intro: `La tasa de justicia es lo que cobra el Poder Judicial para iniciar un juicio. ${j.nota || ''}`,
        t: tabla(['Juicio', 'Alícuota'], [['Reclamo de dinero', pct(j.a)]].concat(j.suc != null ? [['Sucesión', pct(j.suc)]] : [], (j.otros || []).map(o => [o[1], pct(o[2])]))),
        faq: [[`¿Cuánto cuesta iniciar un juicio por $ 10 millones ${en(p)}?`, `${$f(T.CMP['tasa-de-justicia'].v(p))} de tasa de justicia. Los honorarios del abogado y otros gastos van aparte.`]]
      };
    },
    'impuesto-herencia': (p) => ({
      h: 'Escala para padres, hijos y cónyuge',
      intro: 'Buenos Aires cobra un impuesto a quien recibe bienes gratis, por herencia, donación o anticipo de herencia. Cada persona paga por su parte, y solo si supera el mínimo.',
      t: tabla(['Lo que recibís', 'Importe fijo', 'Más, sobre el excedente'], p.herencia.t.map((t, i, a) => [tramo(t, i, a), $f(t[1]), pct(t[2])])),
      faq: [['¿Desde qué monto se paga?', `Padres, hijos y cónyuge pagan si reciben más de ${$f(p.herencia.minimo)}. Para el resto de las personas el mínimo es $ 5.606.568.`],
        ['¿Se paga si los bienes están en otra provincia?', 'Si vivís en la Provincia de Buenos Aires, pagás por todo lo que recibís. Si vivís afuera, solo por los bienes que están en la provincia.']]
    }),
  };

  /* Resumen de la provincia y sus cercanas, para la portada de cada una */
  const cerca = p => {
    const ts = [['transferencia-auto', 'Sellos, auto usado de $ 15 millones'], ['sellos-escritura', 'Sellos, casa de $ 100 millones'], ['patente', 'Patente, auto de $ 25 millones']];
    const filas = [p, ...T.CERCA[p.id].map(id => P.por[id])].map((q, i) => [i ? `<a href="../${q.id}/index.html">${esc(q.nombre)}</a>` : `<strong>${esc(q.nombre)}</strong>`, ...ts.map(([t]) => { const v = T.CMP[t].v(q); return v == null ? 'Sin dato' : $f(v); })]);
    return `<h2>${esc(p.nombre)} y las provincias cercanas</h2><p>Autos: ${esc(T.lectura(p, 'transferencia-auto'))}</p><p>Casas: ${esc(T.lectura(p, 'sellos-escritura'))}</p>${tabla(['Jurisdicción', ...ts.map(t => t[1])], filas)}`;
  };
  const enlaces = (titulo, items) => items.length ? `<h2>${esc(titulo)}</h2><ul class="enlaces">${items.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>` : '';
  const faqHTML = faq => '<h2>Preguntas frecuentes</h2>' + faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');

  return {
    calculadora(d) {
      const p = P.por[d.provincia.id], g = TEMAS[d.tema](p), k = T.CMP[d.tema];
      const suyas = p.calcs.filter(x => x !== d.clave).map(x => [`../../${x}.html`, C.defs[x].tituloCorto]);
      let propio = '';
      if (k) {
        const l = T.cerca(p, d.tema).concat({ q: p, v: k.v(p) }).sort((a, b) => a.v - b.v), ast = q => k.marca && k.marca(q) ? ' *' : '';
        propio = `<h2>${esc(k.titCasos)}</h2>${tabla(k.cabCasos, k.casos(p))}<h2>${esc(d.tema === 'monotributo' ? 'La parte provincial' : p.nombre)} frente a las provincias cercanas</h2><p>${esc(T.lectura(p, d.tema))}</p>${l.length > 1 ? tabla(['Jurisdicción', k.que], l.map(({ q, v }) => [q.id === p.id ? `<strong>${esc(q.nombre)}</strong>` : C.defs[`ar/${q.id}/${d.tema}`] ? `<a href="../${q.id}/${d.tema}.html">${esc(q.nombre)}</a>` : esc(q.nombre), $f(v) + ast(q)])) : ''}${k.pie && l.some(x => !k.marca || k.marca(x.q)) ? `<p class="aviso">${esc(k.pie)}</p>` : ''}<p><a href="../comparar-${d.tema}.html">Ver la comparación de todas las provincias</a></p>`;
      } else {
        propio = `<h2>Según lo que recibís</h2>${tabla(['Lo que recibís', 'Impuesto', 'Sobre el total'], [30e6, 60e6, 120e6, 250e6, 500e6].map(m => { const r = d.calcular({ total: m, parte: 100 }).principal.v; return [$f(m), $f(r), pct(r / m * 100)]; }))}<h2>Cómo se reparte entre herederos</h2><p>El impuesto mira lo que recibe cada persona, no el total de la herencia. Por eso, el mismo patrimonio dividido entre más herederos paga menos. Con una herencia de $ 200 millones, un hijo único pagaría ${$f(d.calcular({ total: 200e6, parte: 100 }).principal.v)}. Si son dos hermanos por partes iguales, cada uno paga ${$f(d.calcular({ total: 200e6, parte: 50 }).principal.v)}, y si son cuatro, ${$f(d.calcular({ total: 200e6, parte: 25 }).principal.v)}.</p>`;
      }
      const html = `<section class="guia" id="guia"><h2>${esc(g.h)}</h2><p>${esc(g.intro.trim())}</p>${g.t}<h2>Ejemplo</h2><p>${esc(ejemplo(d))}</p>${propio}${faqHTML(g.faq)}${enlaces('Más calculadoras de ' + p.de, suyas)}</section>`;
      return { html, faq: g.faq };
    },
    provincia(p) {
      const casa = P.sellosCasa(p, 100e6), pat = P.patente(p, 25e6), f = [['Ingresos Brutos de un comercio que factura $ 60 millones al año', pct(P.tasaIIBB(p, 'com', 60e6))], ['Sellos al comprar una propiedad de $ 100 millones', `${pct(casa.pct)} (${$f(casa.total)})`]];
      if (p.auto) f.push(['Sellos al transferir un auto usado', pct(p.auto.u)]);
      if (pat) f.push([`Patente de un auto de $ 25 millones${p.patente.ciudad ? ' en ' + p.patente.ciudad : ''}`, `${$f(pat.total)} al año`]);
      if (p.justicia) f.push(['Tasa de justicia', pct(p.justicia.a)]);
      if (p.simplificado) f.push(['Ingresos Brutos de un monotributista, por mes', `${$f(p.simplificado.m[0])} a ${$f(p.simplificado.m[p.simplificado.m.length - 1])}`]);
      return `<section class="guia" id="guia"><h2>Impuestos provinciales ${esc(en(p))} en 2026</h2>${T.PERFIL[p.id](p).map(t => `<p>${esc(t)}</p>`).join('')}<h2>Los valores principales</h2><p>${esc(p.org)}. Estos son los valores principales; en cada calculadora está el detalle y la fuente.</p>${tabla(['Impuesto', 'Valor'], f)}${pat ? '' : `<p>Todavía no publicamos la patente de ${esc(p.de)} porque no encontramos la escala 2026 confirmada.</p>`}${cerca(p)}${enlaces('Calculadoras de ' + p.de, p.calcs.map(k => [`../../${k}.html`, C.defs[k].titulo]))}</section>`;
    },
    /* Comparativas de las 24 jurisdicciones, una por tema */
    comparativas: require('./comparativas.js')(C, T, { esc, tabla, faqHTML }),
    mapa() {
      const filas = P.lista.map(p => { const y = P.patente(p, 25e6); return [`<a href="${p.id}/index.html">${esc(p.nombre)}</a>`, pct(P.tasaIIBB(p, 'com', 60e6)), pct(P.sellosCasa(p, 100e6).pct), p.auto ? pct(p.auto.u) : '', y ? pct(y.pct) + (p.patente.ciudad ? ' *' : '') : 'Sin dato']; });
      return `<section class="guia" id="guia"><h2>Los impuestos de las 24 jurisdicciones, comparados</h2><p>Ingresos Brutos de un comercio que factura $ 60 millones al año, sellos de una propiedad de $ 100 millones, sellos de un auto usado y patente anual de un auto de $ 25 millones, como porcentaje de su valor.</p>${tabla(['Provincia', 'Ingresos Brutos', 'Sellos, casa', 'Sellos, auto', 'Patente'], filas)}<p>* La patente la fija cada municipio: tomamos una ciudad de referencia. "Sin dato" quiere decir que no encontramos la escala 2026 confirmada.</p>${enlaces('Comparaciones por tema', this.comparativas.map(c => [c.ruta.slice(3), c.corto]))}</section>`;
    }
  };
};
