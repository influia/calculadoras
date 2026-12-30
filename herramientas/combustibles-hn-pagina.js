/* Texto fijo de hn/combustibles.html. Los precios los pone assets/js/paises/hn-combustibles-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿El precio es igual en todo el país?', 'No. La Secretaría de Energía fija un precio máximo para cada municipio. Cerca de los puertos y de San Pedro Sula cuesta menos; en Olancho y otros lugares lejanos cuesta más, porque se suma el flete.'],
  ['¿Cuándo cambian los precios?', 'El aviso sale el viernes o el fin de semana y los precios nuevos rigen de lunes a domingo.'],
  ['¿Por qué mi municipio dice «estimado»?', 'Los precios de Tegucigalpa y San Pedro Sula se publican al empezar la semana. La tabla con todos los municipios sale días o semanas después. Mientras tanto, usamos el último precio oficial de tu municipio y le sumamos lo que cambiaron esas dos ciudades.'],
  ['¿Qué tan buena es la estimación?', 'La probamos con las tablas de todo un año. Con tres semanas de atraso, el error medio fue de unos 25 centavos por galón y casi nunca pasó de 70 centavos.'],
  ['¿Una gasolinera puede cobrar más?', 'No. Es un precio máximo. Puede cobrar menos. Si te cobran de más, guardá la factura y denunciá en Protección al Consumidor, en sde.gob.hn.'],
  ['¿Por qué no aparecen Islas de la Bahía ni Gracias a Dios?', 'Porque la tabla oficial de municipios no los incluye.'],
  ['¿Me conviene la súper?', 'Solo si el manual de tu carro la pide. En un motor hecho para regular pagás más por galón y no gana fuerza ni rinde más.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/hn-gasolina.webp" alt="Una calculadora con una moneda en la mano carga gasolina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Combustibles</div><h1>Combustibles en tu municipio</h1><p>Cuánto cuesta esta semana la súper, la regular y el diésel donde vivís, cuánto pagás por llenar el tanque y cómo cambió en el último año.</p><p class="sello" id="hn-fecha" role="status">Buscando los precios…</p></section>
<div id="hn-panel" hidden>
<div class="dos"><section class="escenario" id="municipio"><h2>Qué echás y dónde</h2>
<div class="campo"><label for="hn-tipo">Combustible</label><select id="hn-tipo"></select></div>
<div class="campo"><label for="hn-depto">Departamento</label><select id="hn-depto"></select></div>
<div class="campo"><label for="hn-muni">Municipio o lugar</label><select id="hn-muni"></select></div>
<div class="campo"><label for="hn-galones">Galones</label><input id="hn-galones" type="number" inputmode="decimal" min="1" max="500"></div></section>
<section class="escenario" aria-label="El precio en tu municipio"><div id="hn-muni-r" aria-live="polite">${espera}</div></section></div>
<section id="semana"><h2>Tegucigalpa y San Pedro Sula esta semana</h2><div class="fichas-dolar" id="hn-fichas">${espera}</div></section>
<section id="evolucion"><h2>Cómo cambió <span id="hn-de">el precio</span> en el último año</h2><div class="panel-dolar" id="hn-grafico">${espera}</div></section>
<div class="dos"><section class="escenario" id="ranking"><h2>Dónde cuesta menos y dónde más</h2><div id="hn-ranking">${espera}</div></section>
<section class="escenario" id="chimbo"><h2>El chimbo de gas</h2><div id="hn-chimbo">${espera}</div></section></div>
</div>
<section class="guia"><h2>Cómo gastar menos en combustible</h2><ul><li>Mirá el aviso del fin de semana. Si el lunes sube, llená antes del domingo a la noche.</li><li>Si viajás, compará los municipios del camino: en la costa norte suele costar menos.</li><li>Revisá la presión de las llantas cada mes. Con poca presión el carro gasta más.</li><li>Juntá los mandados en un solo viaje: el motor frío gasta más.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="feria-o-super.html"><h3>¿Feria, mercado o súper?</h3><p>Dónde cuesta menos cada cosa de tu compra.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://sen.hn/" target="_blank" rel="noopener">Secretaría de Energía de Honduras (SEN)</a>, Dirección General de Hidrocarburos y Biocombustibles: precios máximos de venta al consumidor final, por semana y por municipio. Las estimaciones y las comparaciones las hacemos nosotros. No es una página oficial del gobierno.</p>
</main>` });
