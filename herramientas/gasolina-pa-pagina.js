/* Texto fijo de pa/gasolina.html. Los precios los pone assets/js/paises/pa-gasolina-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Quién fija el precio de la gasolina en Panamá?', 'La Secretaría Nacional de Energía pone un precio máximo para cada zona, que cambia cada 14 días, los viernes. Ninguna estación puede cobrar más, pero todas pueden cobrar menos.'],
  ['¿De dónde sale la lista de estaciones?', 'De Acodeco, la autoridad del consumidor, que visita las estaciones y publica lo que cobraba cada una. No lo hace todas las semanas: arriba de cada lista está la fecha.'],
  ['¿Por qué dicen «cerca de»?', 'Porque la visita de Acodeco es de otra fecha. Miramos cuánto cobraba cada estación por debajo del máximo de ese día y lo restamos del máximo de hoy. Es una estimación: confirma en la bomba.'],
  ['¿Por qué es más cara en el interior?', 'Por el transporte. En la capital y Colón el máximo es el más bajo del país, y en Changuinola y Puerto Armuelles, de los más altos.'],
  ['¿Falta mi estación?', 'Puede ser. Acodeco revisa muchas, pero no todas. Tampoco hay lista de Darién ni de las comarcas.'],
  ['¿Qué hago si me cobran más que el máximo?', 'Guarda la factura y quéjate en Acodeco, por internet o por teléfono.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito gasolina">
<section class="calc-cab ch-cab"><img src="../assets/img/gasolina.webp" alt="Una calculadora con una moneda en la mano carga gasolina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Gasolina</div><h1>Precio de la gasolina hoy en Panamá</h1><p>Mira el precio máximo en tu zona y qué estaciones suelen cobrar menos la gasolina de 91, la de 95 y el diésel.</p><p class="sello" id="pg-fecha" role="status">Buscando los precios…</p></section>
<div class="ch-panel" id="pg-panel" hidden>
<section class="escenario" aria-label="Tu búsqueda">
<div class="campo"><label for="pg-zona">¿Dónde vas a cargar?</label><select id="pg-zona"></select></div>
<div class="campo" id="pg-sector-campo"><label for="pg-sector">Vía o sector</label><select id="pg-sector"></select></div>
<div class="campo"><label for="pg-tipo">Combustible</label><select id="pg-tipo"></select></div>
<div class="campo"><label for="pg-litros">Litros que vas a cargar</label><input id="pg-litros" type="number" inputmode="decimal" min="1" max="1000"><small>Un sedán lleva entre 40 y 50. Un galón son 3.785 litros.</small></div>
</section>
<section class="escenario" aria-label="Estaciones"><div id="pg-resultado" aria-live="polite"></div></section>
</div>
<section class="guia"><h2>Precio máximo por zona</h2><div id="pg-tabla"></div><div id="pg-evolucion" hidden><h3>Cómo cambió en la capital</h3><div id="pg-evolucion-caja"></div></div></section>
<section class="guia"><h2>Cómo gastar menos en gasolina</h2><ul><li>Elige una estación que cobre por debajo del máximo y te quede de paso. Por pocos centavos no vale la pena desviarte mucho.</li><li>Si viajas al interior, llena el tanque en la capital.</li><li>Usa el octanaje que pide el manual. La de 95 no mejora un motor hecho para 91.</li><li>Mira la fecha del próximo cambio: si va a subir, carga antes del viernes.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="super.html"><h3>¿Qué súper es más barato?</h3><p>Arma tu lista y compara las tiendas de la ciudad.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.acodeco.gob.pa/estadistica-precio/" target="_blank" rel="noopener">Acodeco, precios de combustibles</a>, para las estaciones y la historia, y <a href="https://www.laestrella.com.pa/panama/nacional/combustibles-bajan-de-precio-en-panama-asi-quedaran-la-gasolina-y-el-diesel-desde-el-25-de-diciembre-CO28155623" target="_blank" rel="noopener">La Estrella de Panamá</a>, para los precios máximos que fija la Secretaría Nacional de Energía. El orden y las estimaciones los calculamos nosotros. No es una página oficial del gobierno.</p>
</main>` });
