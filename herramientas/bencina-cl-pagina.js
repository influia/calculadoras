/* Texto fijo de cl/bencina.html. Los precios los pone assets/js/gasolina-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'De Bencina en Línea, el sistema de la Comisión Nacional de Energía (CNE) donde cada estación informa sus precios.'],
  ['¿Por qué en la bomba puede costar distinto?', 'Porque la estación pudo cambiar el precio después de informarlo, o informarlo tarde. Revisa el letrero antes de cargar. Cuando el precio tiene más de una semana, te lo avisamos.'],
  ['¿Es el precio de autoservicio o con atención?', 'Mostramos el más bajo de los dos. Si es el de autoservicio y con atención cuesta más, lo indicamos en la lista.'],
  ['¿Incluye los descuentos de tarjetas y aplicaciones?', 'No. Muchos bancos y aplicaciones descuentan pesos por litro ciertos días. Con ese descuento, una estación más cara puede terminar costando menos.'],
  ['¿La más barata es siempre la que conviene?', 'No. Si queda lejos, el viaje se come el ahorro. Por eso, cuando otra estación más cercana te sale mejor contando el viaje, te lo decimos.'],
  ['¿Guardan mi ubicación?', 'No. Se usa en tu teléfono para medir distancias y se borra al cerrar la página. También puedes escribir tu comuna.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito gasolina">
<section class="calc-cab ch-cab"><img src="../assets/img/cl-bencina.webp" alt="Una calculadora con una moneda en la mano carga bencina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Bencina</div><h1>Bencina más barata cerca de ti</h1><p>Elige tu comuna o usa tu ubicación, y mira qué estaciones venden más barata la 93, la 95, la 97, el diésel o la parafina.</p><p class="sello" id="ga-fecha" role="status">Buscando los precios…</p></section>
<div class="ch-panel" id="ga-panel" hidden>
<section class="escenario" aria-label="Tu búsqueda">
<div class="campo"><label for="ga-lugar">¿Dónde vas a cargar?</label><input id="ga-lugar" type="search" placeholder="Ej.: Maipú, Temuco, Viña del Mar" autocomplete="off"><ul class="ch-hallados" id="ga-hallados"></ul></div>
<div><button type="button" class="sec" id="ga-aqui">Usar mi ubicación</button><p class="aviso" id="ga-aviso" role="status"></p></div>
<div class="campo"><label for="ga-tipo">Combustible</label><select id="ga-tipo"></select></div>
<div class="campo"><label for="ga-radio">Buscar hasta</label><select id="ga-radio"><option value="2">2 km</option><option value="5">5 km</option><option value="10">10 km</option><option value="20">20 km</option></select></div>
<div class="campo"><label for="ga-litros">Litros que vas a cargar</label><input id="ga-litros" type="number" inputmode="decimal" min="1" max="1000"></div>
<div class="campo"><label for="ga-rinde">Kilómetros por litro de tu auto</label><input id="ga-rinde" type="number" inputmode="decimal" min="1" max="100"><small>Sirve para saber si el viaje vale la pena.</small></div>
</section>
<section class="escenario" aria-label="Estaciones"><div id="ga-resultado" aria-live="polite"></div></section>
</div>
<section id="ga-pais" class="guia" hidden><h2>Precio de la bencina por región</h2><div id="ga-estados"></div><div id="ga-evolucion" hidden><h3>Cómo cambió el promedio del país</h3><div id="ga-evolucion-caja"></div></div></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Tomamos el último precio que cada estación informó a la CNE y ordenamos las que están dentro de la distancia que elegiste. Dejamos afuera los precios informados hace más de 30 días y los que están muy lejos del resto, porque casi siempre son errores al escribirlos.</p>
<p>Para saber si conviene ir más lejos sumamos la bencina del viaje de ida y vuelta. Como las calles no van en línea recta, agregamos 30% a la distancia. Si eliges una comuna, medimos desde el punto medio de sus estaciones.</p>
<h2>Cómo gastar menos en bencina</h2><ul><li>Compara cerca de tu ruta diaria: desviarte pocos minutos cuesta casi nada.</li><li>Usa el octanaje que pide el manual de tu auto. Uno más alto no mejora un motor que no lo necesita.</li><li>Revisa la presión de los neumáticos cada mes. Con poca presión el auto gasta más.</li><li>Fíjate qué día descuenta tu tarjeta o tu aplicación.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.bencinaenlinea.cl/" target="_blank" rel="noopener">Bencina en Línea, Comisión Nacional de Energía (CNE)</a>. Los promedios y el orden los calculamos nosotros. No es una página oficial del gobierno.</p>
</main>` });
