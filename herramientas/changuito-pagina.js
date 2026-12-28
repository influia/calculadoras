/* Texto fijo de ar/changuito.html. Los precios los pone assets/js/changuito-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'De la base SEPA (Precios Claros), donde los supermercados informan sus precios al Estado todos los días. La Secretaría de Comercio la publica como datos abiertos.'],
  ['¿Por qué en la góndola puede costar distinto?', 'Una misma cadena puede cobrar distinto en cada sucursal. Mostramos el precio que más se repite entre las sucursales de tu zona. Además, el supermercado puede haberlo cambiado después de informarlo.'],
  ['¿Las ofertas están incluidas?', 'Al principio no: comparamos precios de lista, porque no todas las cadenas informan sus ofertas. Podés sumarlas con la opción «Contar las ofertas». Los descuentos con tarjeta, banco o billetera no están.'],
  ['¿Por qué no están Coto ni mi supermercado de barrio?', 'Porque no figuran en los archivos que publica el Estado. Si Coto vuelve a aparecer, lo sumamos.'],
  ['¿Puedo comparar carne, fruta o verdura?', 'No. Se compara el mismo producto por su código de barras, y lo que se vende por peso no tiene un código común entre supermercados.'],
  ['¿Cada cuánto se actualiza?', 'Una vez por día, a la tarde. La fecha de los precios está arriba de todo.']
];
module.exports = ({ esc }) => ({ faq, html: `<main class="envoltura changuito">
<section class="calc-cab ch-cab"><img src="../assets/img/changuito.webp" alt="Una calculadora con la lista de compras en la mano empuja un changuito lleno" width="900" height="637"><div class="migas"><a href="../index.html">Inicio</a> › El changuito</div><h1>El changuito: dónde sale menos tu compra</h1><p>Armá tu lista y mirá cuánto cuesta en cada supermercado de tu zona, con los precios que las cadenas informan todos los días.</p><p class="sello" id="ch-fecha" role="status">Buscando los precios de hoy…</p></section>
<div class="ch-panel" id="ch-panel" hidden>
<section class="escenario" aria-label="Tu compra">
<div class="campo"><label for="ch-zona">¿Dónde comprás?</label><select id="ch-zona"></select></div>
<a class="ch-atajo" id="ch-atajo" href="#ch-resultado" hidden></a>
<div class="campo"><label for="ch-buscar">Sumá productos</label><input id="ch-buscar" type="search" placeholder="Ej.: yerba 1kg, leche, detergente" autocomplete="off"><ul class="ch-hallados" id="ch-hallados"></ul></div>
<div><p class="ch-sub">O empezá con una lista armada</p><div class="ch-armadas" id="ch-armadas"></div></div>
<div><h2 class="ch-sub">Tu lista <span id="ch-cuenta"></span></h2><ul class="ch-lista" id="ch-lista"></ul><button type="button" class="sec" id="ch-vaciar">Vaciar la lista</button></div>
</section>
<section class="escenario" aria-label="Comparación"><label class="ch-ofertas"><input type="checkbox" id="ch-ofertas"> <span>Contar las ofertas<small>No todas las cadenas las informan, y algunas piden llevar más de una unidad.</small></span></label>
<div id="ch-resultado" aria-live="polite"></div><button type="button" id="ch-compartir" hidden>Compartir mi lista</button></section>
</div>
<section id="ch-evolucion" hidden><h2>Cuánto cambió la compra</h2><div class="grafico" id="ch-evolucion-caja"></div></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Buscamos en cada cadena exactamente el mismo producto, con la misma marca y el mismo tamaño. Después sumamos tu lista completa. Si a un supermercado le falta algo, sumamos lo que ese producto cuesta en promedio en los demás y lo marcamos con el signo ≈, para que no parezca más barato solo porque le faltan cosas.</p>
<p>Aparecen Carrefour (Híper, Market, Express y Maxi), Día, Jumbo, Disco, Vea, ChangoMás, La Anónima, Cooperativa Obrera, Toledo, California y Mariano Max, según lo que haya en cada provincia.</p>
<h2>Cómo gastar menos en el súper</h2><ul><li>Compará la lista entera. El supermercado con la oferta más llamativa no siempre es el más barato para toda la compra.</li><li>Fijate si la diferencia paga el viaje. Ahorrar un poco no conviene si gastás más en nafta o colectivo.</li><li>Mirá el precio por kilo o por litro: el envase grande no siempre sale menos.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datos.produccion.gob.ar/dataset/sepa-precios" target="_blank" rel="noopener">Precios Claros, base SEPA</a>, de la Secretaría de Comercio, con licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>. Resumimos los precios por cadena y zona. Son orientativos: vale el de la góndola.</p>
</main>` });
