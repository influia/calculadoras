/* Texto fijo de py/dolar.html. Los precios los pone assets/js/paises/py-dolar-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Por qué cada casa de cambio tiene otro precio?', 'Porque cada una pone el suyo y lo cambia durante el día. También varía entre ciudades: en Ciudad del Este, donde se cambia mucho, suele ser mejor.'],
  ['¿Qué es la referencia del Banco Central?', 'Un promedio de las operaciones del mercado que se publica cada día hábil. Sirve para saber si te están dando un buen precio, pero nadie está obligado a usarlo.'],
  ['¿Cuál precio miro, compra o venta?', 'Están dichos desde el lado de la casa de cambio. Si vos querés dólares, mirás el de venta. Si tenés dólares y querés guaraníes, el de compra. Acá elegís qué querés hacer y te mostramos el que va.'],
  ['¿El precio es el mismo en el mostrador?', 'Suele serlo, pero puede cambiar en minutos. Llamá o mirá el cartel antes de ir, sobre todo por montos grandes.'],
  ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar changuito">
<section class="calc-cab ch-cab"><img src="../assets/img/py-dolar.webp" alt="Una calculadora sostiene un billete y una moneda junto a un tablero con el precio del dólar" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Paraguay: qué casa de cambio conviene</h1><p>Compará los precios de casas de cambio y bancos para dólares, reales, pesos argentinos y euros, y mirá cuánto ganás o perdés en cada una.</p><p class="sello" id="pd-fecha" role="status">Buscando los precios…</p></section>
<div id="pd-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="pd-fichas"></div></section>
<div class="ch-panel">
<section class="escenario" aria-label="Lo que querés cambiar">
<div class="campo"><label for="pd-op">Qué querés hacer</label><select id="pd-op"><option value="compra">Comprar moneda extranjera</option><option value="venta">Vender moneda extranjera</option></select></div>
<div class="campo"><label for="pd-mon">Moneda</label><select id="pd-mon"></select></div>
<div class="campo"><label for="pd-n">Cantidad</label><input id="pd-n" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="pd-zona">Dónde</label><select id="pd-zona"></select></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="pd-r" aria-live="polite"></div></section>
</div>
<section id="evolucion"><h2>Cómo viene el dólar</h2><p>Valor de referencia del Banco Central al final de cada mes.</p><div id="pd-grafico"></div></section>
</div>
<section><h2>Calculadoras del dólar</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo cambiar sin perder de más</h2><ul><li>Compará al menos dos casas. En montos grandes, unos pocos guaraníes por dólar hacen diferencia.</li><li>Preguntá si te mejoran el precio por cantidad: muchas lo hacen.</li><li>Pedí el comprobante y contá la plata antes de salir del mostrador.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://cotizaciones.volpe.com.py/" target="_blank" rel="noopener">Cotizaciones de Paraguay, de Arturo Volpe</a>, un proyecto abierto que junta lo que publica cada casa de cambio, y el <a href="https://www.bcp.gov.py/webapps/web/cotizacion/monedas-historica" target="_blank" rel="noopener">Banco Central del Paraguay</a> para la historia. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
