/* Texto fijo de mx/super.html. Los precios los pone assets/js/changuito-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'De «Quién es Quién en los Precios», el programa de Profeco. Su personal registra los precios en las tiendas, y Profeco publica la base completa como datos abiertos.'],
  ['¿Por qué los precios no son de hoy?', 'Porque Profeco publica la base una vez al mes, con uno o dos meses de atraso. Los precios exactos ya cambiaron, pero el orden entre supermercados cambia mucho menos. Por eso sirve para elegir dónde comprar, no para saber cuánto vas a pagar.'],
  ['¿Qué tan confiable es si los precios son viejos?', 'Lo probamos: hicimos 1,400 listas de 25 productos con precios de agosto de 2026 y las revisamos con los de octubre. Quien eligió el más barato de agosto pagó en octubre 1% más que en el mejor lugar. Quien eligió al azar pagó casi 4% más.'],
  ['¿Las ofertas están incluidas?', 'Usamos el precio que registró Profeco, que puede ser de oferta ese día. No incluye descuentos con tarjeta, monedero o aplicación.'],
  ['¿Por qué no aparece mi ciudad?', 'Profeco no visita todo el país. Mostramos las ciudades donde hay por lo menos tres cadenas con suficientes productos para comparar.'],
  ['¿Puedo comparar carne, fruta y verdura?', 'Sí, por kilo. La calidad y el tamaño pueden ser distintos de una tienda a otra.']
];
module.exports = ({ esc }) => ({ faq, html: `<main class="envoltura changuito">
<section class="calc-cab ch-cab"><img src="../assets/img/changuito.webp" alt="Una calculadora con la lista de compras en la mano empuja un carrito lleno" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Comparador de súper</div><h1>¿Qué súper es más barato para tu lista?</h1><p>Arma tu lista y mira en qué supermercado de tu ciudad cuesta menos la compra completa, con los precios que registra Profeco.</p><p class="sello" id="ch-fecha" role="status">Buscando los precios…</p></section>
<div class="ch-panel" id="ch-panel" hidden>
<section class="escenario" aria-label="Tu compra">
<div class="campo"><label for="ch-zona">¿Dónde compras?</label><select id="ch-zona"></select></div>
<a class="ch-atajo" id="ch-atajo" href="#ch-resultado" hidden></a>
<div class="campo"><label for="ch-buscar">Agrega productos</label><input id="ch-buscar" type="search" placeholder="Ej.: huevo, frijol negro, detergente" autocomplete="off"><ul class="ch-hallados" id="ch-hallados"></ul></div>
<div><p class="ch-sub">O empieza con una lista armada</p><div class="ch-armadas" id="ch-armadas"></div></div>
<div><h2 class="ch-sub">Tu lista <span id="ch-cuenta"></span></h2><ul class="ch-lista" id="ch-lista"></ul><button type="button" class="sec" id="ch-vaciar">Vaciar la lista</button></div>
</section>
<section class="escenario" aria-label="Comparación"><p class="aviso">Úsalo para elegir dónde comprar. Los precios de hoy pueden ser distintos: Profeco los publica con uno o dos meses de atraso.</p>
<div id="ch-resultado" aria-live="polite"></div><button type="button" id="ch-compartir" hidden>Compartir mi lista</button></section>
</div>
<section id="ch-evolucion" hidden><h2>Cuánto cambió el súper</h2><div class="grafico" id="ch-evolucion-caja"></div></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Buscamos en cada cadena el mismo producto, con la misma marca y el mismo tamaño, y sumamos tu lista completa. Si a un supermercado le falta algo, sumamos lo que ese producto cuesta en promedio en los demás y lo marcamos con el signo ≈, para que no parezca más barato solo porque le faltan cosas.</p>
<p>De cada cadena usamos el precio del medio entre las tiendas de tu ciudad que visitó Profeco en el último mes publicado. Están Walmart, Bodega Aurrera, Soriana, Chedraui, La Comer, Fresko, H-E-B, Casa Ley, S-Mart y otras, según la ciudad.</p>
<h2>Cómo gastar menos en el súper</h2><ul><li>Compara la lista completa. La tienda con la oferta más llamativa no siempre es la más barata para todo.</li><li>Revisa si la diferencia paga el viaje.</li><li>Mira el precio por kilo o por litro: el empaque grande no siempre cuesta menos.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="gasolina.html"><h3>Gasolina más barata cerca de ti</h3><p>Con precios de cada día.</p></a><a class="tarjeta" href="presupuesto-quincenal.html"><h3>Presupuesto quincenal</h3><p>Reparte tu quincena entre gastos y ahorro.</p></a></div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datos.profeco.gob.mx/" target="_blank" rel="noopener">Profeco, datos abiertos del programa Quién es Quién en los Precios</a>. Los resúmenes por cadena y ciudad son cálculos nuestros. No es una página oficial de Profeco ni cuenta con su aval.</p>
</main>` });
