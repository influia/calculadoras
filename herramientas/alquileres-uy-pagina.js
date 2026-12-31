/* Texto fijo de uy/alquileres.html. Los números los pone assets/js/paises/uy-alquileres-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es el coeficiente de reajuste?', 'Es el número por el que se multiplica el alquiler cuando se cumple el año. Se publica cada mes por decreto. Es el menor entre lo que subió la Unidad Reajustable de Alquileres y lo que subieron los precios.'],
  ['¿Mi contrato usa ese coeficiente?', 'Fijate en la cláusula del precio. Si está dentro del régimen de la ley de arrendamientos, sí. Si es de libre contratación, puede decir UI, dólares u otra forma de ajuste, y vale lo que firmaste.'],
  ['¿Cada cuánto puede subir?', 'En el régimen de la ley, una vez por año. Si el contrato es de libre contratación, cuando lo diga la cláusula.'],
  ['¿Qué mes elijo?', 'El mes en que se cumple el año de contrato, o el año del último aumento.'],
  ['¿Por qué cambia tanto según la forma de ajuste?', 'Porque cada una sigue algo distinto: los precios, los sueldos o el dólar. La UI sigue la inflación casi al día. La UR sigue los sueldos. El dólar puede subir o bajar mucho en un año.'],
  ['¿Pueden cobrarme más que el coeficiente?', 'En el régimen de la ley, no. Si te piden más, mostrá el coeficiente publicado y consultá antes de pagar.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/alquileres.webp" alt="Una calculadora con una llave en la mano junto a una casa en alquiler" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Alquileres e inflación</div><h1>Alquileres e inflación en Uruguay</h1><p>Mirá cuánto sube tu alquiler según lo que dice el contrato, cómo viene la inflación y cuánto vale hoy la plata de antes.</p><p class="sello" id="al-fecha" role="status">Buscando los datos…</p></section>
<div id="al-panel" hidden>
<section id="valores"><div class="fichas-dolar" id="al-fichas"></div></section>
<div class="dos"><section class="escenario" id="reajuste"><h2>¿Cuánto me sube el alquiler?</h2>
<div class="campo"><label for="al-a">Alquiler que pagás hoy, en pesos</label><input id="al-a" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="al-mes">Mes en que se cumple el año</label><select id="al-mes"></select></div>
<div class="campo"><label for="al-forma">Cómo se ajusta tu contrato</label><select id="al-forma"></select></div><div id="al-r" aria-live="polite"></div></section>
<section class="escenario" id="antes"><h2>¿Cuánto vale hoy la plata de antes?</h2>
<div class="campo"><label for="al-monto">Monto en pesos</label><input id="al-monto" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="al-dm">De qué mes</label><select id="al-dm"></select></div>
<div class="campo"><label for="al-da">De qué año</label><select id="al-da"></select></div><div id="al-antes-r" aria-live="polite"></div></section></div>
<section id="evolucion"><h2>Inflación y reajuste, mes a mes</h2><div class="panel-dolar" id="al-grafico"></div></section>
</div>
<section><h2>Calculadoras de alquiler</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p>Con el coeficiente oficial, multiplicamos tu alquiler por el del mes que elegiste. En las otras formas dividimos el valor de ese mes por el de un año antes. Para la inflación usamos el último índice conocido antes de ese mes.</p>
<p>Si tu alquiler está en dólares, el monto en dólares no cambia: te mostramos cuántos pesos más o menos necesitás para pagarlo.</p>
<h2>Antes de aceptar el aumento</h2><ul><li>Leé la cláusula del precio y fijate en qué fecha se ajusta.</li><li>Pedí que te manden la cuenta por escrito, con el coeficiente que usaron.</li><li>Si alquilás desde hace años, compará con avisos del barrio: a veces se puede negociar.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datosuruguay.com/coeficiente-ajuste-alquiler?utm_source=api&amp;utm_medium=attribution&amp;utm_campaign=backlinks" target="_blank" rel="noopener">Datos de datosUruguay.com</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>), que junta lo que publican el INE y el BCU, y <a href="https://www.impo.com.uy/valores/" target="_blank" rel="noopener">IMPO</a> para los coeficientes más nuevos. No es una página oficial.</p>
</main>` });
