/* Texto fijo de es/luz-por-horas.html y es/gasolineras.html. Los precios los ponen es-luz-ui.js y es-gasolineras-ui.js en el navegador. */
/* Se generan solo las que están en `secciones` de España (core.js). La de gasolineras está en pausa hasta probarla con datos reales del Ministerio;
   para publicarla, sumar en core.js:
   { url: 'es/gasolineras.html', titulo: 'La gasolinera más barata', texto: 'Los precios oficiales de tu zona, y si te compensa el viaje.', boton: 'Gasolina', color: 'verde', dibujo: 'assets/img/es-gasolina.webp', icono: 'assets/img/es-gasolina-boton.webp', alt: 'Una calculadora llena el depósito de un coche en un surtidor' } */
'use strict';
const preguntas = (faq, esc) => `<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`;
const LUZ = [
  ['¿Es el precio que voy a pagar en mi factura?', 'No exactamente. Es el precio del mercado más los peajes, los cargos y los impuestos. Tu compañía suma además las pérdidas de la red, otros costes del sistema y su margen, así que pagarás algo más. Lo que sirve es la comparación entre horas.'],
  ['¿Es lo mismo que el PVPC?', 'No. El PVPC es la tarifa regulada y mezcla el precio del mercado de cada hora con precios a futuro, que son más estables. Por eso en el PVPC la diferencia entre horas suele ser menor. El precio oficial lo publica Red Eléctrica.'],
  ['Tengo un precio fijo, ¿me sirve?', 'Si pagas lo mismo a cualquier hora, no ahorras cambiando de horario. Si tu contrato tiene dos o tres precios, fíjate en el periodo: punta, llano o valle.'],
  ['¿A qué hora salen los precios de mañana?', 'El mercado los publica a primera hora de la tarde. Aquí aparecen poco después.'],
  ['¿Sirve para Canarias, Ceuta y Melilla?', 'Solo como orientación. Allí los impuestos son otros, y en Ceuta y Melilla las horas punta y llano empiezan una hora más tarde.']
];
const GAS = [
  ['¿De dónde salen los precios?', 'Del Ministerio para la Transición Ecológica. Las gasolineras están obligadas a comunicarle sus precios cuando los cambian.'],
  ['¿Cada cuánto se actualizan?', 'Varias veces al día. La hora de los precios está arriba de todo. Si la gasolinera los ha cambiado después, vale el del surtidor.'],
  ['¿Están incluidos los descuentos?', 'No. Son los precios para cualquier cliente, sin tarjetas de fidelidad, aplicaciones ni cupones.'],
  ['¿Por qué no sale una gasolinera que conozco?', 'Puede ser solo para socios o profesionales, que aquí no mostramos, o no vender el combustible que has elegido.'],
  ['¿Cómo calculáis la distancia?', 'Medimos en línea recta y sumamos un 30 %, que es más o menos lo que se añade por carretera. Es una aproximación: comprueba la ruta en el mapa.'],
  ['¿Guardáis mi ubicación?', 'No. Se usa solo en tu navegador para ordenar las gasolineras, y al cerrar la página se pierde.']
];
module.exports = ({ esc }) => [{
  ruta: 'es/luz-por-horas.html', nombre: 'La luz hora por hora', scripts: ['paises/es-luz-ui.js'], llamada: 'Calc.paginaLuz()', faq: LUZ,
  titulo: 'Precio de la luz hoy hora por hora', desc: 'El precio de la luz hoy y mañana, hora por hora: cuál es la hora más barata y cuándo te conviene poner la lavadora o cargar el coche.',
  html: `<main class="envoltura especial">
<section class="calc-cab ch-cab">{{DIBUJO}}<div class="migas"><a href="index.html">Inicio</a> › La luz hora por hora</div><h1>El precio de la luz, hora por hora</h1><p>Mira qué horas son baratas hoy y mañana, y cuándo te conviene poner la lavadora, el horno o cargar el coche.</p><p class="sello" id="lz-fecha" role="status">Buscando los precios de hoy…</p></section>
<div id="lz-panel" hidden>
<p class="aviso" id="lz-viejo" hidden>Los peajes y cargos de este año todavía no están cargados: usamos los del año anterior.</p>
<div class="ch-panel">
<section class="escenario" aria-label="Precio por horas"><div class="chips" id="lz-dias" role="group" aria-label="Día"></div><div id="lz-grafico"></div><p class="aviso">Toca una barra para ver esa hora.</p></section>
<section class="escenario" aria-label="Detalle de la hora"><div id="lz-detalle" aria-live="polite"></div></section>
</div>
<dl class="datos lz-datos" id="lz-resumen"></dl>
<h2>¿Cuándo lo pongo?</h2>
<div class="ch-panel">
<section class="escenario" aria-label="Tu aparato"><div class="campo"><label for="lz-aparato">¿Qué vas a usar?</label><select id="lz-aparato"><option value="lavadora">Lavadora</option><option value="lavavajillas">Lavavajillas</option><option value="secadora">Secadora</option><option value="horno">Horno</option><option value="termo">Termo eléctrico</option><option value="coche">Coche eléctrico</option><option value="otro">Otro</option></select></div>
<div class="campos"><div class="campo"><label for="lz-kwh">Consumo de cada uso, en kWh</label><input id="lz-kwh" type="text" inputmode="decimal" value="0,8"><small>Es orientativo. Mira la etiqueta del aparato.</small></div><div class="campo"><label for="lz-horas">Cuánto dura</label><select id="lz-horas">${[1, 2, 3, 4, 5, 6, 8].map(h => `<option value="${h}"${h === 2 ? ' selected' : ''}>${h} ${h === 1 ? 'hora' : 'horas'}</option>`).join('')}</select></div></div></section>
<section class="escenario" aria-label="Mejor momento"><div id="lz-plan" aria-live="polite"></div></section>
</div>
<details class="lz-todas"><summary>Ver las 24 horas en una tabla</summary><div class="tabla-ancha" id="lz-tabla"></div></details>
</div>
<section id="lz-evolucion" hidden><h2>Los últimos 30 días</h2><div class="grafico" id="lz-evolucion-caja"></div></section>
<section class="guia"><h2>Punta, llano y valle</h2><p>Además del precio del mercado pagas peajes y cargos, que cambian según la hora. De lunes a viernes, en la península, Baleares y Canarias:</p>
<div class="tabla-ancha"><table><thead><tr><th scope="col">Periodo</th><th scope="col">Horas</th></tr></thead><tbody><tr><th scope="row">Punta, la más cara</th><td>De 10 a 14 y de 18 a 22</td></tr><tr><th scope="row">Llano</th><td>De 8 a 10, de 14 a 18 y de 22 a 24</td></tr><tr><th scope="row">Valle, la más barata</th><td>De 0 a 8</td></tr></tbody></table></div>
<p>Los sábados, los domingos, el 6 de enero y los festivos nacionales de fecha fija son valle todo el día. Los festivos de tu comunidad o de tu municipio no cuentan.</p>
<h2>Cómo pagar menos</h2><ul><li>Mueve primero lo que más gasta: coche eléctrico, termo, secadora y calefacción. La televisión o las luces apenas se notan.</li><li>Al mediodía el sol abarata el mercado, pero hasta las 14 h entre semana pagas peajes de punta. Compara antes de decidir.</li><li>Revisa la potencia contratada: se paga todos los días aunque no enciendas nada.</li></ul>
<p>También te puede servir: <a href="factura-luz.html">calcular tu factura de la luz</a>, <a href="consumo-electrodomesticos.html">cuánto gasta un electrodoméstico</a> y <a href="bono-social-luz.html">el bono social</a>.</p>
${preguntas(LUZ, esc)}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> precio del mercado diario, <a href="https://www.omie.es/" target="_blank" rel="noopener">OMIE</a>. Los precios de cada cuarto de hora se promedian por horas. Peajes y cargos: <a href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-27471" target="_blank" rel="noopener">Resolución de la CNMC de 23 de diciembre de 2026</a> y <a href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-27419" target="_blank" rel="noopener">Orden TED/1395/2026</a>. Impuestos: 5,11 % de impuesto eléctrico y 21 % de IVA. OMIE no participa en esta web.</p>
</main>` }, {
  ruta: 'es/gasolineras.html', nombre: 'Gasolinera más barata', scripts: ['paises/es-gasolineras-ui.js'], llamada: 'Calc.paginaGasolineras()', faq: GAS,
  titulo: 'Gasolinera más barata cerca de ti hoy', desc: 'Encuentra la gasolinera más barata de tu zona con los precios oficiales de hoy, y mira si te compensa el viaje.',
  html: `<main class="envoltura especial">
<section class="calc-cab ch-cab">{{DIBUJO}}<div class="migas"><a href="index.html">Inicio</a> › Gasolinera más barata</div><h1>La gasolinera más barata, y si compensa ir</h1><p>Compara los precios oficiales de tu zona. Si usas tu ubicación, descontamos lo que gastas en llegar.</p><p class="sello" id="gs-fecha" role="status">Buscando los precios de hoy…</p></section>
<div class="ch-panel" id="gs-panel" hidden>
<section class="escenario" aria-label="Tu repostaje">
<button type="button" id="gs-cerca">Buscar cerca de mí</button><p class="aviso" id="gs-lugar" role="status"></p>
<div class="campos" id="gs-donde"><div class="campo"><label for="gs-zona">Provincia</label><select id="gs-zona"></select></div><div class="campo"><label for="gs-municipio">Municipio</label><select id="gs-municipio"></select></div></div>
<div class="campos" id="gs-alrededor" hidden><div class="campo"><label for="gs-radio">Hasta dónde irías</label><select id="gs-radio">${[3, 5, 10, 20, 40].map(k => `<option value="${k}"${k === 10 ? ' selected' : ''}>${k} km</option>`).join('')}</select></div><div class="campo"><button type="button" class="sec" id="gs-otra">Elegir provincia</button></div></div>
<div class="campos"><div class="campo"><label for="gs-prod">Combustible</label><select id="gs-prod"></select></div><div class="campo"><label for="gs-litros">Litros que vas a echar</label><input id="gs-litros" type="text" inputmode="decimal"></div></div>
<div class="campo"><label for="gs-consumo">Consumo de tu coche cada 100 km, en litros</label><input id="gs-consumo" type="text" inputmode="decimal"><small>Solo se usa con tu ubicación, para calcular lo que cuesta el viaje.</small></div>
<label class="ch-ofertas"><input type="checkbox" id="gs-abiertas"> <span>Solo las que están abiertas ahora</span></label>
</section>
<section class="escenario" aria-label="Resultado"><div id="gs-resultado" aria-live="polite"></div></section>
</div>
<section id="gs-evolucion" hidden><h2>Cómo va el precio</h2><div class="grafico" id="gs-evolucion-caja"></div></section>
<section id="gs-mapa" hidden><h2>De la provincia más barata a la más cara</h2><div id="gs-provincias"></div></section>
<section class="guia"><h2>Cuándo compensa desviarse</h2><p>Con 40 litros, cada 5 céntimos de diferencia son 2 €. Un coche que gasta 6,5 litros a los 100 km consume unos 10 céntimos por kilómetro con la gasolina a 1,50 €. Un desvío de 10 km de ida y 10 de vuelta se come esos 2 €.</p>
<h2>Cómo gastar menos en combustible</h2><ul><li>Mira el precio antes de entrar en la autopista: dentro suele ser más caro.</li><li>Compara el precio final, con tu tarjeta o tu descuento. A veces una gasolinera cara con descuento sale mejor.</li><li>Lleva las ruedas con la presión correcta y quita la baca si no la usas.</li></ul>
<p>También te puede servir: <a href="gasto-gasolina.html">cuánto gasto en gasolina</a>, <a href="coste-coche.html">cuánto cuesta tener coche</a> y <a href="coche-electrico-o-gasolina.html">coche eléctrico o de gasolina</a>.</p>
${preguntas(GAS, esc)}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datos.gob.es/es/catalogo/e05068001-precio-de-carburantes-en-las-gasolineras-espanolas" target="_blank" rel="noopener">precio de carburantes en las gasolineras españolas</a>, del Ministerio para la Transición Ecológica y el Reto Demográfico. Los resumimos por provincia y quitamos los precios que son claramente un error. El Ministerio no participa en esta web ni la respalda.</p>
</main>` }];
