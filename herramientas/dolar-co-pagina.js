/* Texto fijo de co/dolar.html. Los precios los pone assets/js/dolar-pais-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es la TRM?', 'La tasa representativa del mercado: el promedio de lo que se pagó por los dólares el día hábil anterior. La certifica la Superintendencia Financiera y es el precio oficial de referencia.'],
  ['¿Puedo comprar dólares a la TRM?', 'Casi nunca. Las casas de cambio y los bancos ponen su propio precio: compran más barato y venden más caro. La TRM te sirve para saber si te están ofreciendo algo razonable.'],
  ['¿A qué hora cambia?', 'La del día siguiente se conoce en la tarde, y rige todo ese día. Los fines de semana y festivos sigue la misma. Cuando ya está publicada la próxima, te la mostramos.'],
  ['¿Qué dólar me cobran si pago con tarjeta en el exterior?', 'Depende del banco y de la franquicia. Muchas usan la TRM del día en que se procesa la compra, que puede ser uno o dos días después, y algunas suman una comisión. Pregunta en tu banco.'],
  ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/co-dolar.webp" alt="Una calculadora sostiene un billete y una moneda junto a un tablero con el precio del dólar" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Colombia</h1><p>La TRM de hoy y la de mañana, cómo viene, un conversor y cuánto valía el dólar cualquier día desde 1991.</p><p class="sello" id="dp-fecha" role="status">Buscando el dólar de hoy…</p></section>
<div id="dp-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="dp-fichas">${espera}</div><p id="dp-resumen"></p></section>
<div class="dos"><section class="escenario" id="convertir"><h2>Pasar dólares a pesos</h2>
<div class="campo"><label for="dp-usd">Dólares</label><input id="dp-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="dp-local">Pesos</label><input id="dp-local" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="dp-ofrecen">¿A cuánto te lo ofrecen? (opcional)</label><input id="dp-ofrecen" type="text" inputmode="decimal" placeholder="Ej.: 3.300" autocomplete="off"></div><p id="dp-ofrecen-r" aria-live="polite"></p></section>
<section class="escenario" id="fecha"><h2>¿Cuánto valía ese día?</h2>
<div class="campo"><label for="dp-dia">Día</label><input id="dp-dia" type="date"></div>
<div class="campo"><label for="dp-dia-usd">Dólares (opcional)</label><input id="dp-dia-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-dia-r" aria-live="polite"></div></section></div>
<section id="evolucion"><h2>Cómo viene el dólar</h2><div class="panel-dolar" id="dp-grafico">${espera}</div><div id="dp-dias"></div></section>
</div>
<section><h2>Calculadoras del dólar</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo cambiar sin perder de más</h2><ul><li>Compara el precio que te ofrecen con la TRM antes de aceptar. Escríbelo arriba y te decimos la diferencia.</li><li>En los aeropuertos el cambio suele ser peor. Cambia ahí solo lo justo para llegar.</li><li>Usa casas de cambio registradas ante la DIAN y pide el recibo.</li><li>Si te mandan dinero del exterior, mira cuánto te llega al final, no solo la comisión.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.datos.gov.co/d/32sa-8pi3" target="_blank" rel="noopener">Superintendencia Financiera de Colombia, tasa de cambio representativa del mercado</a>, en Datos Abiertos (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-SA 4.0</a>). No es una página oficial ni una recomendación de inversión.</p>
</main>` });
