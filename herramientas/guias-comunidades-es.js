/* Texto fijo de las páginas de las comunidades de España. Sale de los mismos datos que las calculadoras y los ejemplos
   vienen de calcular(), así que no hay que tocarlo cuando cambian las cifras. */
'use strict';
module.exports = function (C) {
  const Z = C.zonas.es, U = C.paises.es.util, limpio = s => String(s).replace(/<[^>]+>/g, '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n = x => x.toLocaleString('es-ES', { maximumFractionDigits: 2 }), pc = x => n(x) + '\u00a0%', eur = x => C.fmt(x, 'dinero', 'es'), red = x => Math.round(x).toLocaleString('es-ES') + '\u00a0€';
  const tabla = (cab, l) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${l.map(f => `<tr>${f.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const preguntas = faq => '<h2>Preguntas frecuentes</h2>' + faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  const lista = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), y = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const escala = f => f.length === 1 ? [['Cualquier precio', pc(f[0][1])]] : f.map(([h, t], i) => [h === Infinity ? `Más de ${red(f[i - 1][0])}` : i ? `De ${red(f[i - 1][0])} a ${red(h)}` : `Hasta ${red(h)}`, pc(t)]);
  const itp = (c, p) => Z.compra(c, p, false), cuota = (c, b) => c.irpf ? U.renta({ bruto: b }, c).cuota : null;
  const hijo = (c, v, edad = 45) => { const h = Z.herencia(c, { valor: v, quien: 'hijo', edad, patrimonio: 0 }); return h && h.pagar; };
  /* Lugar entre las comunidades, de más barata a más cara. Los empates se cuentan aparte */
  function lugar(c, f, que) {
    const v = f(c), otras = lista.filter(o => o !== c && f(o) != null), dif = 0.5;
    const menos = otras.filter(o => f(o) < v - dif).length, mas = otras.filter(o => f(o) > v + dif).length, igual = otras.length - menos - mas;
    if (!menos) return igual > 0 ? `Es ${que} más bajo de España, empatado con ${igual} ${igual > 1 ? 'territorios' : 'territorio'} más.` : `Es ${que} más bajo de España.`;
    if (!mas) return igual > 0 ? `Es ${que} más alto de España, empatado con ${igual} ${igual > 1 ? 'territorios' : 'territorio'} más.` : `Es ${que} más alto de España.`;
    return `En ${menos} ${menos > 1 ? 'territorios se paga' : 'territorio se paga'} menos y en ${mas}, más.`;
  }
  const casoNueva = r => r.ajdNota || (r.ajd != null ? pc(r.ajd) : r.ajdB ? `${pc(r.ajdB)} menos` : 'sin rebaja');
  const casoUsada = r => r.solo === 'nueva' ? 'no se aplica' : r.t === 0 ? 'exento' : r.b ? `${pc(r.b)} menos` : r.u ? r.u.map(([h, t], i) => h === Infinity ? `${pc(t)} si cuesta más` : `${pc(t)} si no pasa de ${red(h)}`).join(', ') : Array.isArray(r.t) ? r.t.map(([h, t]) => h === Infinity ? `${pc(t)} por el resto` : `${pc(t)} hasta ${red(h)}`).join(' y ') : pc(r.t);

  function vivienda(c) {
    const nueva = c.impuesto !== 'IPSI', p = [120000, 200000, 350000], g = itp(c, 200000), mejor = c.red.filter(r => r.solo !== 'nueva').map(r => [r, Z.compra(c, 140000, false, r.id)]).filter(x => !x[1].pasa).sort((a, b) => a[1].impuesto - b[1].impuesto)[0], gen = itp(c, 140000);
    const faq = [];
    if (mejor && gen.impuesto - mejor[1].impuesto > 1) faq.push([`¿Quién paga menos ITP ${c.en}?`, `El mayor descuento es para este caso: ${mejor[0].n[0].toLowerCase() + mejor[0].n.slice(1)}. En una vivienda de 140.000 € pagaría ${eur(mejor[1].impuesto)} en vez de ${eur(gen.impuesto)}. Hay más requisitos en la norma, así que compruébalos antes de firmar.`]);
    if (c.ciudad) faq.push([`¿Por qué se paga tan poco ${c.en}?`, 'El tipo es del 6 %, pero la ley del impuesto rebaja la cuota a la mitad en las operaciones sobre inmuebles de Ceuta y Melilla.']);
    faq.push(nueva ? [`¿Qué pago ${c.en} si la vivienda es nueva?`, c.ajd === 0 ? 'El IVA del 10 %. La primera entrega de una vivienda no paga actos jurídicos documentados.' : `${c.impuesto === 'IGIC' ? 'El IGIC, con un tipo general del 7 %, en lugar del IVA' : 'El IVA del 10 %'}, y además actos jurídicos documentados, con un tipo general del ${pc(Z.compra(c, 200000, true).tipoAjd)} en un piso de 200.000 €.`] : [`¿Y si compro una vivienda nueva ${c.en}?`, 'No se aplica el IVA de la Península, sino el IPSI, que cobra la ciudad. No hemos podido confirmar el tipo vigente, así que no lo calculamos. Consúltalo con la ciudad autónoma o en la notaría.']);
    faq.push(c.unico ? ['¿El tipo se aplica por tramos?', `No. ${c.nombre} mira el precio total y aplica un solo tipo a todo. Pasar de ${red(c.itp[0][0])} por un euro sube el impuesto entero.`] : c.itp.length > 1 ? ['¿Si paso de tramo pago más por todo el precio?', `No. El tipo más alto solo se aplica a la parte que pasa de ${red(c.itp[0][0])}.`] : ['¿Cambia el tipo si la casa es más cara?', `No. ${c.nombre} tiene un tipo general único, sea cual sea el precio.`]);
    faq.push(c.foral ? ['¿Dónde se paga?', `En la hacienda foral, no en la Agencia Tributaria. ${c.id === 'pais-vasco' ? 'Álava, Bizkaia y Gipuzkoa tienen cada una su norma, con diferencias en los requisitos de los tipos reducidos.' : 'Navarra tiene su propia ley del impuesto.'}`] : ['¿Dónde se paga?', c.ciudad ? 'En la Agencia Tributaria, porque las ciudades autónomas no tienen cedido el impuesto.' : `En la agencia tributaria ${c.de}, con el modelo 600. Hace falta para inscribir la vivienda en el registro.`]);
    return { faq, html: `<h2>Cuánto se paga ${c.en}</h2><p>Un piso de segunda mano de 200.000 € paga ${eur(g.impuesto)} de ITP. ${lugar(c, o => itp(o, 200000).impuesto, 'el impuesto')}</p>${tabla([c.unico ? 'Precio total' : 'Precio', 'Tipo general del ITP'], escala(c.itp))}`
      + (c.red.length ? `<h2>Tipos reducidos</h2>${tabla(['Caso', 'Segunda mano', 'AJD de vivienda nueva'], c.red.map(r => [esc(r.n), esc(casoUsada(r)), esc(casoNueva(r))]))}` : '')
      + `<h2>Ejemplos</h2>${tabla(['Precio', 'Segunda mano', ...(nueva ? [`Nueva (${c.impuesto || 'IVA'} y AJD)`] : [])], p.map(v => [red(v), eur(itp(c, v).impuesto), ...(nueva ? [eur(Z.compra(c, v, true).impuesto)] : [])]))}` };
  }

  function comunidad(c) {
    const partes = [], h = [150000, 300000, 600000], d = Object.fromEntries([18000, 30000, 60000].map(b => [b, cuota(c, b)]));
    const media = b => { const l = lista.filter(o => o.irpf && !o.ciudad).map(o => cuota(o, b)); return l.reduce((a, x) => a + x, 0) / l.length; };
    const v = itp(c, 200000), url = '../';
    partes.push(`<h2>Comprar vivienda</h2><p>Un piso de segunda mano de 200.000 € paga ${eur(v.impuesto)} de impuesto de transmisiones. ${lugar(c, o => itp(o, 200000).impuesto, 'el impuesto')} ${c.red.length ? `Hay ${c.red.length > 1 ? c.red.length + ' casos con tipo reducido' : 'un caso con tipo reducido'}.` : ''} <a href="comprar-vivienda.html">Calcula tu caso</a>.</p>`);
    const s = c.isd, notaH = s.vasco ? 'Los primeros 400.000 € de cada heredero están exentos y el resto paga el 1,5 %.' : s.navarra ? 'Los primeros 250.000 € no pagan. El cónyuge paga después un 0,8 % y los hijos y padres, del 2 % al 16 %.' : s.cataluna ? 'Cada hijo resta 100.000 € y después tiene una bonificación que baja cuando la herencia es mayor. El cónyuge tiene un 99 %.' : s.canarias ? 'Hay una bonificación del 99,9 % para la familia directa.' : s.bonifBase ? 'La bonificación va del 100 % al 80 % y es menor cuanto más grande es la herencia.' : `${s.reduccion ? `Cada heredero directo resta ${red(s.reduccion)}` : 'Se aplica la reducción estatal, de 15.956,87 €'}${s.bonif ? `, y sobre el impuesto que queda hay una bonificación del ${pc(s.bonif)}` : ''}.`;
    partes.push(`<h2>Herencias</h2><p>${notaH} ${s.nota ? esc(s.nota) : ''} ${lugar(c, o => hijo(o, 600000), 'el impuesto para un hijo que hereda 600.000 €')}</p>${tabla(['Un hijo adulto hereda', 'Paga'], h.map(x => [red(x), hijo(c, x) < 0.005 ? 'nada' : eur(hijo(c, x))]))}<p>Es una estimación sin la reducción por la vivienda habitual. <a href="${url}impuesto-sucesiones.html">Calcula tu herencia</a>.</p>`);
    if (c.irpf) {
      const dif = d[30000] - media(30000), dif2 = d[60000] - media(60000);
      const compara = x => Math.abs(x) < 5 ? 'casi lo mismo que la media' : `${red(Math.abs(x))} ${x < 0 ? 'menos' : 'más'} que la media`;
      partes.push(`<h2>IRPF</h2><p>${c.ciudad ? 'No tiene escala propia: usa la estatal y después resta el 60 % de la cuota a quien vive y gana su dinero en la ciudad. ' : `La parte autonómica empieza en el ${pc(c.irpf[0][1])} y llega al ${pc(c.irpf[c.irpf.length - 1][1])}. `}Con un sueldo de 30.000 € se pagan ${red(d[30000])} al año, ${compara(dif)} de las comunidades de régimen común. Con 60.000 €, ${red(d[60000])}, ${compara(dif2)}.</p>${c.ciudad ? '' : tabla(['Base liquidable', 'Tipo autonómico 2026'], escala(c.irpf))}<p>No incluye las deducciones propias. <a href="${url}irpf-por-comunidad.html">Compara tu sueldo en todas</a>.</p>`);
    } else partes.push(`<h2>Renta foral</h2><p>${c.id === 'navarra' ? 'Navarra tiene su propio IRPF, con tipos que llegan al 52 %' : 'Álava, Bizkaia y Gipuzkoa tienen su propio IRPF, con una escala común que llega al 49 %'}, y la declaración se presenta en la hacienda foral. <a href="${url}irpf-navarra-pais-vasco.html">Calcula tu cuota foral</a>.</p>`);
    partes.push(`<h2>Coche de segunda mano</h2><p>Al comprar a un particular se paga el ${pc(c.coche.t)}${c.coche.potente ? `, o el ${pc(c.coche.potente)} si el coche es muy potente` : ''}. ${esc(c.coche.viejo || '')} <a href="${url}coche-segunda-mano.html">Calcula el impuesto</a>.</p>`);
    partes.push(`<h2>Festivos propios de 2027</h2><ul>${c.fiestas.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([m, dia, t]) => `<li>${dia} de ${MESES[m - 1]}: ${esc(t)}</li>`).join('')}</ul><p>${esc(c.notaFiestas || '')} Se suman a los festivos de toda España y a los dos de cada municipio. <a href="${url}dias-laborables.html">Cuenta los días de trabajo</a>.</p>`);
    return `<section class="guia" id="guia">${partes.join('')}</section>`;
  }
  return {
    calculadora(d) { const t = vivienda(d.provincia); return { faq: t.faq, html: `<section class="guia" id="guia">${t.html}${preguntas(t.faq)}</section>` }; },
    comunidad,
    mapa() {
      return `<section class="guia" id="guia"><h2>Qué cambia de una comunidad a otra</h2><p>Las cotizaciones, el paro, las pensiones y el salario mínimo son iguales en toda España. Cambian el impuesto al comprar una vivienda, el de sucesiones, la mitad del IRPF, el impuesto de los coches usados y varios festivos. Navarra y el País Vasco, además, tienen sus propios impuestos.</p>
        ${tabla(['Comunidad', 'Piso usado de 200.000 €', 'Hijo que hereda 300.000 €', 'IRPF con 30.000 €', 'Coche usado'], lista.map(c => [`<a href="${c.id}/index.html">${c.nombre}</a>`, red(itp(c, 200000).impuesto), hijo(c, 300000) < 1 ? 'casi nada o nada' : red(hijo(c, 300000)), c.irpf ? red(cuota(c, 30000)) : 'foral', pc(c.coche.t)]))}
        <p>La herencia es la de un hijo de 45 años, sin la reducción por la vivienda habitual. El IRPF es el de 2026 de una persona sin hijos y sin deducciones.</p></section>`;
    }
  };
};
