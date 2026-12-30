/* Texto fijo de pa/super.html. Los precios los pone assets/js/paises/pa-super-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'De Acodeco, la autoridad del consumidor. Cada quincena revisa los alimentos de la canasta básica en supermercados y mercaditos de los distritos de Panamá y San Miguelito, y publica la lista.'],
  ['¿Son los precios de hoy?', 'No. La lista sale unas semanas después de la visita, y arriba está la quincena. Sirve para saber quién suele cobrar menos; en la tienda puede haber cambiado.'],
  ['¿Comparan la misma marca?', 'No siempre. Acodeco mira el mismo producto y la misma medida, pero la marca puede ser distinta en cada tienda. En carnes, frutas y verduras también cambia la calidad.'],
  ['¿Por qué dos locales de la misma cadena tienen precios iguales?', 'Porque en algunos casos los informa la propia cadena, según aclara Acodeco.'],
  ['¿Qué pasa si una tienda no tiene un producto de mi lista?', 'Lo contamos al precio promedio y te lo avisamos. Así no parece más barata solo por tener menos cosas. Si le falta más del 30% de tu lista, no la mostramos.'],
  ['¿Y si vivo en el interior?', 'Acodeco publica esta lista solo para la capital y San Miguelito. Si compras en una de las mismas cadenas, te sirve como guía.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito feria">
<section class="calc-cab ch-cab"><img src="../assets/img/changuito.webp" alt="Una calculadora con la lista de compras en la mano empuja un carrito lleno" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Comparador de súper</div><h1>¿Qué súper es más barato en Panamá?</h1><p>Arma tu lista y mira cuánto cuesta en el Rey, Super 99, Xtra, Riba Smith, El Machetazo y El Fuerte, y en los mercaditos de tu sector.</p><p class="sello" id="fe-fecha" role="status">Buscando los precios…</p></section>
<div id="fe-panel" hidden>
<div class="ch-panel">
<section class="escenario" aria-label="Productos">
<div class="campo"><label for="su-sector">¿Dónde compras?</label><select id="su-sector"></select></div>
<p><label><input type="checkbox" id="su-chicos"> Incluir mercaditos y abarroterías</label></p>
<a class="ch-atajo" id="fe-atajo" href="#fe-compra" hidden></a>
<div class="ch-armadas" id="fe-grupos" role="group" aria-label="Tipo de producto"></div>
<ul class="ga-lista fe-lista" id="fe-lista"></ul>
</section>
<section class="escenario" id="fe-compra" aria-label="Tu lista"><h2 class="ch-sub">Tu lista <span id="fe-cuenta"></span></h2><div id="fe-total" aria-live="polite"></div>
<div class="ch-armadas"><button type="button" class="sec" id="fe-tipica">Compra de ejemplo</button><button type="button" class="sec" id="fe-vaciar">Vaciar</button></div></section>
</div>
<section class="guia"><h2>Qué cadena es más barata</h2><div id="su-cadenas"></div><h2>Donde más conviene comparar</h2><p>Los alimentos con más diferencia entre un supermercado y otro.</p><div class="fe-cambios" id="su-dif"></div></section>
</div>
<section class="guia"><h2>Cómo ahorrar en el súper</h2><ul><li>Compara lo que más pesa en tu cuenta: carne, pollo, café, queso y aceite.</li><li>En arroz, pasta y granos, la marca de la casa suele ser la más barata.</li><li>Si tienes una tienda mucho más barata en café o queso, compra para el mes y haz lo demás cerca de casa.</li><li>Mira las ferias del IMA de tu sector para arroz, porotos y pollo.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="gasolina.html"><h3>Precio de la gasolina hoy</h3><p>El máximo de tu zona y quién cobra menos.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.acodeco.gob.pa/estadistica-precio/" target="_blank" rel="noopener">Acodeco, precios de la canasta básica de alimentos</a>. Los totales y las comparaciones los calculamos nosotros. Dejamos afuera los precios muy lejos del resto, que suelen ser errores. No es una página oficial del gobierno.</p>
</main>` });
