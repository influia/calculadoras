/* Texto fijo de do/combustibles.html. Los precios los pone assets/js/paises/do-combustibles-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿El precio es igual en todas las bombas?', 'Sí. El Ministerio de Industria, Comercio y Mipymes (MICM) fija cada semana el precio máximo al público, y rige en todo el país. Por eso aquí no hay un buscador de bombas: lo que cambia es la semana.'],
  ['¿Cuándo cambian los precios?', 'El aviso sale los viernes y los precios nuevos rigen desde el sábado hasta el viernes siguiente. A veces quedan iguales por varias semanas.'],
  ['¿Por qué los precios anteriores no tienen centavos?', 'Porque el archivo histórico del ministerio los publica sin centavos. Por eso no contamos como cambio una diferencia de menos de un peso.'],
  ['¿Me conviene la premium?', 'Solo si el manual de tu carro la pide. En un motor hecho para regular, pagas más por galón sin una mejora que lo compense.'],
  ['¿Me conviene pasarme a gas?', 'El galón de GLP cuesta menos, pero rinde menos kilómetros, y hay que sumar la instalación. Haz la cuenta con lo que recorres en la calculadora de convertir a gas.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/do-gasolina.webp" alt="Una calculadora con una moneda en la mano carga gasolina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Combustibles</div><h1>Combustibles de la semana</h1><p>Cuánto cuesta el galón de gasolina, gasoil y GLP en República Dominicana, lo que gastas tú y cómo cambió desde 2010.</p><p class="sello" id="do-fecha" role="status">Buscando los precios…</p></section>
<div id="do-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="do-fichas">${espera}</div></section>
<div class="campo"><label for="do-tipo">Tu combustible</label><select id="do-tipo"></select></div>
<div class="dos"><section class="escenario" id="gasto"><h2>Lo que gastas</h2>
<div class="campo"><label for="do-tanque">Galones de tu tanque</label><input id="do-tanque" type="number" inputmode="decimal" min="1" max="500"></div>
<div class="campo"><label for="do-rinde">Kilómetros por galón</label><input id="do-rinde" type="number" inputmode="decimal" min="1" max="300"></div>
<div class="campo"><label for="do-semana">Kilómetros que haces por semana</label><input id="do-semana" type="number" inputmode="decimal" min="0" max="10000"></div><div id="do-gasto-r" aria-live="polite"></div></section>
<section class="escenario" id="fecha"><h2>¿Cuánto costaba ese día?</h2>
<div class="campo"><label for="do-dia">Día</label><input id="do-dia" type="date"></div><div id="do-dia-r" aria-live="polite"></div></section></div>
<section id="evolucion"><h2>Cómo cambió <span id="do-de">el precio</span></h2><div class="panel-dolar" id="do-grafico">${espera}</div><div id="do-tabla"></div></section>
</div>
<section class="guia"><h2>Cómo gastar menos en combustible</h2><ul><li>Mira el aviso del viernes. Si la semana que viene sube, llena antes del sábado.</li><li>Revisa la presión de las gomas cada mes. Con poca presión el carro gasta más.</li><li>Usa el combustible que pide el manual de tu carro.</li><li>Junta los recados en un solo viaje: el motor frío gasta más.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="colmado-o-super.html"><h3>¿Colmado, mercado o súper?</h3><p>Dónde cuesta menos cada cosa de tu compra.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://micm.gob.do/" target="_blank" rel="noopener">Ministerio de Industria, Comercio y Mipymes (MICM)</a>, precios de la semana, y su <a href="https://datos.gob.do/dataset/precios-de-los-combustibles" target="_blank" rel="noopener">archivo de precios desde 2010</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>). Quitamos semanas repetidas del archivo. <a href="https://github.com/influia/calculadoras/tree/datos-do" target="_blank" rel="noopener">Nuestra versión de los datos</a> tiene la misma licencia. No es una página oficial del gobierno.</p>
</main>` });
