/* Texto fijo de ni/luz.html. La cuenta la hace assets/js/paises/ni-luz-ui.js con la tarifa de ni.js. */
'use strict';
const faq = [
  ['¿Por qué el recibo sube tanto si me paso de 150 kWh?', 'Porque cambian cuatro cosas a la vez: se pierde el subsidio de todos los kilovatios, no solo de los que te pasaste, suben el cargo fijo y el alumbrado, y empezás a pagar 15% de IVA.'],
  ['¿Tengo que pedir el subsidio?', 'El recibo lo aplica según el consumo residencial del mes. Si gastaste hasta 150 kWh y no lo ves, reclamá en la distribuidora.'],
  ['¿Y si me facturan más de 30 días?', 'El INE toma el límite como 5 kWh por día. Si tu recibo cubre 33 días, compará tu consumo por día y revisá cómo te lo contaron.'],
  ['¿Los jubilados pagan menos?', 'Sí, la ley les da un beneficio aparte sobre los primeros 150 kWh. No está incluido en esta cuenta.'],
  ['¿Sirve para un negocio?', 'No. Los comercios, las industrias y las iglesias tienen otras tarifas. Esta es la residencial, que en el recibo figura como T-0.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/ni-luz.webp" alt="Una calculadora sostiene un bombillo encendido junto a un medidor de luz" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Recibo de luz</div><h1>Recibo de luz</h1><p>Poné tus kilovatios y mirá cuánto vas a pagar en Disnorte o Dissur, cuánto te ahorra el subsidio y qué pasa si te pasás de 150.</p><p class="sello">Tarifa residencial del INE de diciembre de 2026</p></section>
<div class="ch-panel">
<section class="escenario" aria-label="Tu consumo">
<div class="campo"><label for="lz-k">Consumo del mes, en kWh</label><input id="lz-k" type="number" inputmode="numeric" min="1" max="20000"><small>Está en tu recibo.</small></div>
<div class="campo"><label for="lz-zona">Tu municipio</label><select id="lz-zona"></select><small>Cambia lo que pagás de alumbrado público.</small></div>
<div id="lz-salto" aria-live="polite"></div>
</section>
<section class="escenario" aria-label="Tu recibo"><div id="lz-r" aria-live="polite"></div></section>
</div>
<section id="salto"><h2>El salto de los 150 kWh</h2><div class="panel-dolar" id="lz-grafico"></div></section>
<section class="guia"><h2>Cuánto se paga según el consumo</h2><div id="lz-tabla"></div></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p>La energía se cobra por bloques: los primeros 25 kWh son los más baratos y cada bloque siguiente cuesta más. Hasta 150 kWh por mes se aplica la tarifa social. Desde 151 rige la tarifa completa desde el primer kilovatio.</p>
<p>Después sumamos el cargo fijo de comercialización, el alumbrado público de tu municipio y 1% de regulación sobre la energía. El IVA es de 15% y solo lo pagan los consumos de más de 150 kWh; lo calculamos sobre la suma de todos los cargos.</p>
<p>Si tu recibo tiene deudas, multas, reconexión o recolección de basura, el total va a ser distinto.</p>
<h2>Cómo bajar el recibo</h2><ul><li>Anotá la lectura de tu medidor a mitad de mes: si ya vas por 75 kWh, estás justo en el límite.</li><li>El aire acondicionado es lo que más pesa. Una hora menos por día se nota.</li><li>Planchá todo junto, una vez por semana.</li><li>Revisá los empaques de la refrigeradora y dejá un espacio entre ella y la pared.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="canasta.html"><h3>¿Cuánto subió tu compra?</h3><p>La canasta básica, producto por producto.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.ine.gob.ni/?page_id=128939" target="_blank" rel="noopener">Instituto Nicaragüense de Energía (INE), pliegos tarifarios de Disnorte y Dissur</a>, y <a href="https://faolex.fao.org/docs/pdf/nic63442-2021.pdf" target="_blank" rel="noopener">Ley 272 de la Industria Eléctrica</a> para el IVA. Las cuentas las hacemos nosotros. No es una página oficial del gobierno ni de las empresas.</p>
</main>` });
