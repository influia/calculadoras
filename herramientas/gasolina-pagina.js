/* Texto fijo de mx/gasolina.html. Los precios los pone assets/js/gasolina-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'De la Comisión Nacional de Energía (CNE). Cada gasolinera está obligada a reportar sus precios, y la CNE publica la lista todos los días.'],
  ['¿Por qué en la bomba puede costar distinto?', 'Porque la gasolinera pudo cambiar el precio después de reportarlo, o reportarlo tarde. Revisa el tablero antes de cargar. Si cobra más de lo que anuncia, puedes quejarte en Profeco al 55 5568 8722.'],
  ['¿Hay un precio máximo?', 'Hay un acuerdo voluntario entre el gobierno y los gasolineros para vender la Magna a menos de 24 pesos y el diésel a menos de 27. Se renovó en septiembre de 2026 por seis meses. No es una obligación, y la Premium no está incluida.'],
  ['¿Por qué no aparece la marca?', 'La lista oficial trae el nombre del dueño del permiso, no el del letrero. Usa el botón del mapa para ubicar la gasolinera.'],
  ['¿La más barata es siempre la que conviene?', 'No. Si queda lejos, el viaje se come el ahorro. Por eso, cuando otra gasolinera más cercana te sale mejor contando el viaje, te lo decimos.'],
  ['¿Guardan mi ubicación?', 'No. Se usa en tu teléfono para medir distancias y se borra al cerrar la página. También puedes escribir tu ciudad.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito gasolina">
<section class="calc-cab ch-cab"><img src="../assets/img/gasolina.webp" alt="Una calculadora con una moneda en la mano carga gasolina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Gasolina</div><h1>Gasolina más barata cerca de ti</h1><p>Elige tu ciudad o usa tu ubicación, y mira qué gasolineras venden más barato la Magna, la Premium o el diésel.</p><p class="sello" id="ga-fecha" role="status">Buscando los precios de hoy…</p></section>
<div class="ch-panel" id="ga-panel" hidden>
<section class="escenario" aria-label="Tu búsqueda">
<div class="campo"><label for="ga-lugar">¿Dónde vas a cargar?</label><input id="ga-lugar" type="search" placeholder="Ej.: Guadalajara, Iztapalapa, Mérida" autocomplete="off"><ul class="ch-hallados" id="ga-hallados"></ul></div>
<div><button type="button" class="sec" id="ga-aqui">Usar mi ubicación</button><p class="aviso" id="ga-aviso" role="status"></p></div>
<div class="campo"><label for="ga-tipo">Combustible</label><select id="ga-tipo"></select></div>
<div class="campo"><label for="ga-radio">Buscar hasta</label><select id="ga-radio"><option value="2">2 km</option><option value="5">5 km</option><option value="10">10 km</option><option value="20">20 km</option></select></div>
<div class="campo"><label for="ga-litros">Litros que vas a cargar</label><input id="ga-litros" type="number" inputmode="decimal" min="1" max="1000"></div>
<div class="campo"><label for="ga-rinde">Kilómetros por litro de tu auto</label><input id="ga-rinde" type="number" inputmode="decimal" min="1" max="100"><small>Sirve para saber si el viaje vale la pena.</small></div>
</section>
<section class="escenario" aria-label="Gasolineras"><div id="ga-resultado" aria-live="polite"></div></section>
</div>
<section id="ga-pais" class="guia" hidden><h2>Precio de la gasolina por estado</h2><div id="ga-estados"></div><div id="ga-evolucion" hidden><h3>Cómo cambió el promedio del país</h3><div id="ga-evolucion-caja"></div></div></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Tomamos el precio que cada gasolinera reportó a la CNE y ordenamos las que están dentro de la distancia que elegiste. Quitamos los precios que están muy lejos del resto, porque casi siempre son errores de captura, y los de estaciones que reportan dos precios distintos para lo mismo.</p>
<p>Para saber si conviene ir más lejos sumamos la gasolina del viaje de ida y vuelta. Como las calles no van en línea recta, agregamos 30% a la distancia.</p>
<h2>Cómo gastar menos en gasolina</h2><ul><li>Compara cerca de tu ruta diaria: desviarte pocos minutos cuesta casi nada.</li><li>Usa la gasolina que pide el manual de tu auto. La Premium no mejora un motor hecho para Magna.</li><li>Revisa la presión de las llantas cada mes. Con poca presión el auto gasta más.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.cne.gob.mx/ConsultaPrecios/GasolinasyDiesel/GasolinasyDiesel.html" target="_blank" rel="noopener">CNE, precios de gasolinas y diésel por estación de servicio</a>, y <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>) para las ciudades. Los promedios y el orden los calculamos nosotros. No es una página oficial del gobierno.</p>
</main>` });
