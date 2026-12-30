/* Texto fijo de bo, ec y py/combustibles.html. Los precios están en assets/js/tanque-ui.js. */
'use strict';
const T = {
  bo: {
    img: 'bo-gasolina', inicio: '../index.html', h1: 'Gasolina y diésel en Bolivia: cuánto cuesta llenar el tanque', intro: 'Los precios de hoy, cuánto gastás por mes con tu auto y cómo cambió el diésel desde que se quitó la subvención.',
    c: 'Qué cargás', t: 'Litros que entran en el tanque', r: 'Kilómetros que hacés con un litro', k: 'Kilómetros por mes', mt: '¿Cuánto cargo con esta plata?', m: 'Bolivianos que querés poner',
    faq: [
      ['¿Quién pone el precio?', 'La gasolina y el gas tienen precio fijo por decreto. El del diésel lo calcula la Agencia Nacional de Hidrocarburos (ANH) según el costo de importarlo y el dólar oficial.'],
      ['¿Por qué el diésel cambia tan seguido?', 'Porque desde septiembre de 2026 no tiene subvención y sigue los precios de afuera. La ANH puede actualizarlo cada cuatro días.'],
      ['¿La gasolina va a subir en enero?', 'El Gobierno dijo el 28 de diciembre de 2026 que no. Si cambia, lo actualizamos acá.'],
      ['¿Conviene la premium?', 'Solo si el manual de tu auto la pide. En un motor común no da más fuerza ni rinde mucho más.'],
      ['¿Es igual en todo el país?', 'Sí, el precio final es el mismo en todos los surtidores habilitados. Si te cobran más, podés reclamar en la ANH.']
    ],
    tips: ['Si tu auto lo permite, compará con GNV: el metro cúbico cuesta menos de la mitad que un litro de gasolina.', 'Inflá las ruedas cada quince días. Una rueda baja gasta más.', 'Si usás diésel, fijate si está por cambiar el precio antes de llenar.'],
    fuente: '<a href="https://eju.tv/2026/12/el-precio-del-diesel-baja-a-bs-1718-desde-este-jueves-24-de-diciembre/" target="_blank" rel="noopener">eju!: diésel a Bs 17,18 desde el 24 de diciembre</a>, <a href="https://correodelsur.com/economia/20260919/el-nuevo-precio-del-diesel-en-bolivia-es-de-bs-17-95-el-litro.html" target="_blank" rel="noopener">Correo del Sur: diésel de septiembre</a> y <a href="https://correodelsur.com/economia/20260114/conoce-los-nuevos-precios-de-gasolina-diesel-y-gnv-tras-la-promulgacion-del-ds-5516.html" target="_blank" rel="noopener">precios de gasolina y GNV del DS 5516</a>'
  },
  ec: {
    img: 'ec-gasolina', inicio: 'index.html', h1: 'Gasolina en Ecuador: cuánto cuesta llenar el tanque', intro: 'Los precios de este mes, cuánto gastas con tu carro y cómo cambiaron la Extra, la Ecopaís y el diésel durante el año.',
    c: 'Qué cargas', t: 'Galones que entran en el tanque', r: 'Kilómetros que haces con un galón', k: 'Kilómetros por mes', mt: '¿Cuánto cargo con este dinero?', m: 'Dólares que quieres poner',
    faq: [
      ['¿Cuándo cambian los precios?', 'El 12 de cada mes. Los de Extra, Ecopaís y diésel se calculan con una fórmula que sigue el precio internacional, con un límite para que no suban ni bajen de golpe.'],
      ['¿Por qué la Súper no tiene un solo precio?', 'Porque está liberada desde 2018. Cada gasolinera pone el suyo y se publica uno sugerido. Compara antes de cargar.'],
      ['¿Extra y Ecopaís cuestan lo mismo?', 'Sí. La Ecopaís lleva una parte de etanol de caña y se vende sobre todo en la Costa.'],
      ['¿Puedo pasar de Súper a Extra?', 'Mira el manual del carro. Si pide 92 octanos o más, la Extra puede hacer trabajar mal al motor. Si no lo pide, pagas de más por la Súper.'],
      ['¿Cuántos litros tiene un galón?', 'En Ecuador se usa el galón de Estados Unidos: 3,785 litros.']
    ],
    tips: ['Si el precio va a bajar el 12, carga lo justo los días anteriores. Si va a subir, llena antes.', 'Revisa la presión de las llantas cada quince días. Una llanta baja gasta más.', 'En las subidas de la Sierra el carro rinde menos: usa tu rendimiento real.'],
    fuente: '<a href="https://www.eluniverso.com/economia/indicadores-economicos/precios-oficiales-combustibles-reduccion-agencia-de-regulacion-y-control-de-hidrocarburos-arch-ecuador-2026-nota/" target="_blank" rel="noopener">El Universo: precios oficiales hasta el 11 de enero de 2027</a>, <a href="https://www.elcomercio.com/actualidad/ecuador/precio-gasolina-super-ecuador-hasta-cuando/" target="_blank" rel="noopener">El Comercio: precio sugerido de la Súper</a> y <a href="https://www.metroecuador.com.ec/noticias/2026/11/28/gasolinas-en-ecuador-2026-asi-cambiaron-los-precios-de-extra-ecopais-y-diesel-de-enero-a-diciembre/" target="_blank" rel="noopener">Metro: precios mes a mes de 2026</a>'
  },
  py: {
    img: 'py-nafta', inicio: 'index.html', h1: 'Nafta y diésel en Paraguay: qué marca cobra menos', intro: 'El precio de cada emblema, cuánto sale llenar tu tanque en cada uno y cuánto gastás por mes.',
    c: 'Qué cargás', t: 'Litros que entran en el tanque', r: 'Litros que gastás cada 100 km', k: 'Kilómetros por mes', mt: '¿Cuánto cargo con esta plata?', m: 'Guaraníes que querés poner',
    faq: [
      ['¿Todas las estaciones de una marca cobran igual?', 'Casi siempre, pero no es obligatorio. Son los precios de lista de cada emblema: una estación del interior puede cobrar distinto.'],
      ['¿Quién pone los precios?', 'Cada empresa pone los suyos. Petropar es del Estado y suele marcar el camino: cuando sube o baja, las demás la siguen a los pocos días.'],
      ['¿Qué nafta le pongo a mi auto?', 'La que pide el manual. Ponerle más octanos a un motor común no le da más fuerza ni hace que gaste menos.'],
      ['¿Qué diferencia hay entre el diésel común y el premium?', 'El premium tiene mucho menos azufre. Las camionetas nuevas suelen necesitarlo. En un motor viejo el común alcanza.'],
      ['¿Cada cuánto actualizan esta página?', 'Los precios se cargan a mano cuando las empresas avisan un cambio. Arriba decimos de qué día son.']
    ],
    tips: ['Fijate si tu banco o tu billetera devuelve parte de la carga algún día de la semana: a veces descuenta más que cambiar de marca.', 'Inflá las cubiertas cada quince días. Una cubierta baja gasta más.', 'No cruces la ciudad para ahorrar poco: mirá cuánto cambia el tanque completo.'],
    fuente: '<a href="https://fulltanque.net/precios" target="_blank" rel="noopener">FullTanque: precios de lista por emblema, al 5 de diciembre de 2026</a>, <a href="https://www.lanacion.com.py/negocios/2026/12/01/alliana-anuncia-nueva-reduccion-de-g-300-en-el-diesel/" target="_blank" rel="noopener">La Nación: baja del diésel en Petropar</a> y <a href="https://www.abc.com.py/economia/2026/10/28/precios-de-combustibles-cuanto-subieron-el-gasoil-y-las-naftas-en-petropar-y-los-privados-en-2026/" target="_blank" rel="noopener">ABC Color: cuánto subieron en 2026</a>'
  }
};
module.exports = (pais, { esc, tarjetas }) => {
  const t = T[pais], campo = (id, txt, paso) => `<div class="campo"><label for="${id}">${txt}</label><input id="${id}" type="number" inputmode="decimal" min="0" step="${paso}"></div>`;
  return { faq: t.faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/${t.img}.webp" alt="Una calculadora con una moneda en la mano carga combustible en un surtidor" width="900" height="637"><div class="migas"><a href="${t.inicio}">Inicio</a> › Combustibles</div><h1>${t.h1}</h1><p>${t.intro}</p><p class="sello" id="ta-fecha" role="status">Buscando los precios…</p></section>
<section id="precios"><div class="fichas-dolar" id="ta-precios"></div></section>
<div class="dos"><section class="escenario" id="tanque"><h2>Tu auto</h2>
<div class="campo"><label for="ta-c">${t.c}</label><select id="ta-c"></select></div>
${campo('ta-t', t.t, 'any')}${campo('ta-r-n', t.r, 'any')}${campo('ta-k', t.k, 'any')}</section>
<section class="escenario" aria-label="Resultado"><div id="ta-r" aria-live="polite"></div></section></div>
<section class="escenario" id="plata"><h2>${t.mt}</h2>${campo('ta-m', t.m, 'any')}<div id="ta-m-r" aria-live="polite"></div></section>
<section id="historia"><h2 id="ta-h-t">Cómo cambió</h2><div id="ta-h"></div></section>
<section><h2>Calculadoras para seguir</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo gastar menos</h2><ul>${t.tips.map(x => `<li>${x}</li>`).join('')}</ul>
<h2>Preguntas frecuentes</h2>${t.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> ${t.fuente}. No es una página oficial.</p>
</main>`.replace('<h2>Tu auto</h2>', pais === 'ec' ? '<h2>Tu carro</h2>' : '<h2>Tu auto</h2>') };
};
