/* Texto fijo de cr/luz.html. Las tarifas las pone assets/js/paises/cr-tarifas-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Puedo elegir mi empresa de luz?', 'No. Cada empresa atiende una zona. La comparación sirve para entender tu recibo y para saber cuánto cambia si te mudás.'],
  ['¿Qué falta para llegar al total de mi recibo?', 'El alumbrado público, el aporte al Cuerpo de Bomberos y el IVA cuando corresponde. Cambian según la empresa y el consumo.'],
  ['¿Por qué el kilovatio cuesta más si gasto más?', 'Porque la tarifa va por bloques. Los primeros kilovatios son más baratos y los últimos, más caros. En el ICE, la ESPH y Coopelesca además sube el cargo fijo.'],
  ['¿Cuándo cambian las tarifas?', 'La Aresep las revisa cada año, con efecto en enero, y puede ajustarlas en otros meses por el costo de generar electricidad.'],
  ['¿Qué es la tarifa horaria?', 'Es una opción de algunas empresas donde el precio depende de la hora: de noche es mucho más barato. Conviene si podés pasar consumos grandes a la noche, como cargar un carro eléctrico.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito">
<section class="calc-cab ch-cab"><img src="../assets/img/cr-luz.webp" alt="Una calculadora sostiene un bombillo encendido junto a un medidor de luz" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Recibo de luz</div><h1>Recibo de luz por empresa</h1><p>Poné tus kilovatios y mirá cuánto pagás con el ICE, la CNFL y las demás empresas de Costa Rica, y cuánto cambia en 2027.</p><p class="sello" id="cr-fecha" role="status">Buscando las tarifas…</p></section>
<div class="ch-panel" id="cr-panel" hidden>
<section class="escenario" aria-label="Tu consumo">
<div class="campo"><label for="lu-empresa">Tu empresa</label><select id="lu-empresa"></select></div>
<div class="campo"><label for="lu-kwh">Consumo del mes, en kWh</label><input id="lu-kwh" type="number" inputmode="decimal" min="1" max="5000"><small>Está en tu recibo.</small></div>
<div class="campo"><label for="lu-mes">Tarifa vigente</label><select id="lu-mes"></select></div>
</section>
<section class="escenario" aria-label="Tu recibo"><div id="lu-resultado" aria-live="polite"></div></section>
</div>
<section class="guia" id="lu-todas" hidden><h2>El mismo consumo en las ocho empresas</h2><div id="lu-tabla"></div></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p>Usamos la tarifa residencial de cada empresa que publica la Aresep. En la CNFL, Jasec, Coopeguanacaste, Coopesantos y Coopealfaroruiz pagás un monto fijo por los primeros kilovatios y después cada kilovatio según su bloque.</p>
<p>En el ICE, la ESPH y Coopelesca hay un cargo fijo que depende de tu consumo, y además se paga cada kilovatio desde el primero. Por eso, pasar de un bloque a otro por poco puede costar más de lo que parece.</p>
<h2>Cómo bajar el recibo</h2><ul><li>Empezá por el agua caliente: la ducha y el tanque son lo que más gasta.</li><li>Revisá los empaques de la refrigeradora y no la pongas al lado de la cocina.</li><li>Mirá en qué bloque estás: ahorrar los kilovatios que te pasan de un bloque es lo que más rinde.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://aresep.go.cr/datos-abiertos/" target="_blank" rel="noopener">Aresep, datos abiertos de tarifas de electricidad</a>. Las cuentas las hacemos nosotros. No es una página oficial del gobierno ni de las empresas.</p>
</main>` });
