/* Texto fijo de ar/donde-rinde-mas.html, con el gráfico de los últimos 12 meses (rendimiento-mp.json). */
'use strict';
const MESES = require('./rendimiento-mp.json');
const n = (x, d = 1) => x.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' %';
const mes = (m, op) => new Date(m + '-15T12:00:00').toLocaleDateString('es-AR', op);
const largo = m => mes(m, { month: 'long', year: 'numeric' });
const acum = k => (MESES.reduce((a, x) => a * (1 + x[k] / 100), 1) - 1) * 100;
const max = Math.ceil(Math.max(...MESES.flatMap(x => [x.mp, x.inflacion])));
const gano = MESES.filter(x => x.mp > x.inflacion), fin = MESES[MESES.length - 1].mes, ini = MESES[0].mes;
const alto = v => (v / max * 100).toFixed(1) + '%';
const veredicto = gano.length === 0 ? 'En los últimos doce meses con datos, en ninguno le ganó a la inflación.' : gano.length === 12 ? 'En los últimos doce meses con datos, siempre le ganó a la inflación.' : `En los últimos doce meses con datos, le ganó a la inflación en ${gano.length === 1 ? 'uno solo' : gano.length}${gano.length < 4 ? ` (${gano.map(x => largo(x.mes)).join(', ')})` : ''}.`;
const redondo = v => '$ ' + (Math.round(v / 1000) * 1000).toLocaleString('es-AR');

const faq = [
  ['¿Qué quiere decir TNA?', 'Es la tasa nominal anual: lo que pagarían en un año sin sumar los intereses al capital. Para saber cuánto es por 30 días, dividila por 365 y multiplicala por 30. Una TNA de 24 % da casi 2 % por mes.'],
  ['¿Es seguro dejar la plata en una billetera?', 'Depende de dónde quede. En un banco, los depósitos tienen un seguro que devuelve la plata hasta un límite si el banco cierra. Las billeteras como Mercado Pago la ponen en un fondo común de inversión, que es de bajo riesgo pero no tiene ese seguro. Las tasas mucho más altas que el resto merecen más cuidado.'],
  ['¿Por qué la cuenta que más paga no siempre es la primera?', 'Porque muchas pagan esa tasa solo hasta un tope. Si tenés más que eso, lo que sobra gana menos o nada. Por eso ordenamos por la plata que ganás con tu monto y no por la tasa.'],
  ['¿Puedo hacer un plazo fijo en un banco donde no soy cliente?', 'En muchos sí. Se hace desde la web del banco y la plata sale de tu cuenta de otro banco.'],
  ['¿Por qué no está el plazo fijo de mi banco?', 'Mostramos solo los que tenemos de una fuente que podemos publicar. Buscá la tasa en la web de tu banco, escribila en «Tasa que te pagan hoy» y te decimos cuánto ganás.'],
  ['¿Cada cuánto se actualizan las tasas?', 'Las volvemos a pedir cuando entrás, como mucho cada tres horas. Las de los fondos tienen unos días de demora, y al lado de cada una está su fecha.'],
  ['¿Cobran por aparecer en la lista?', 'No. Ninguna empresa nos paga por aparecer ni por estar más arriba. El orden sale de la cuenta.']
];
const html = `<section class="guia" id="guia">
<h2>¿Mercado Pago le gana a la inflación?</h2>
<p>${veredicto} Entre ${largo(ini)} y ${largo(fin)}, la plata en Mercado Pago creció ${n(acum('mp'))} y los precios subieron ${n(acum('inflacion'))}. Quien dejó ahí $ 1.000.000 terminó con ${redondo(1e6 * (1 + acum('mp') / 100))}, y para comprar lo mismo que antes necesitaba ${redondo(1e6 * (1 + acum('inflacion') / 100))}.</p>
<figure class="meses"><figcaption>Rendimiento de Mercado Pago e inflación de cada mes</figcaption>
<div class="leyenda"><span><b style="background:#2fa9ae"></b>Mercado Pago</span><span><b style="background:#8c7bff"></b>Inflación</span></div>
<div class="meses-plot" aria-hidden="true"><div class="meses-eje">${[...Array(max + 1)].map((_, i) => `<span style="bottom:${alto(i)}">${i} %</span>`).join('')}</div>${MESES.map(x => `<div class="mes" tabindex="-1"><i style="height:${alto(x.mp)};background:#2fa9ae"></i><i style="height:${alto(x.inflacion)};background:#8c7bff"></i><em>${mes(x.mes, { month: 'short' }).replace('.', '').slice(0, 3)}</em><span class="globo"><strong>${largo(x.mes)}</strong><span>Mercado Pago: ${n(x.mp)}</span><span>Inflación: ${n(x.inflacion)}</span></span></div>`).join('')}</div></figure>
<details class="comparar"><summary>Ver los números de cada mes</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Mes</th><th scope="col">Mercado Pago</th><th scope="col">Inflación</th></tr></thead><tbody>${MESES.slice().reverse().map(x => `<tr><th scope="row">${largo(x.mes)}</th><td>${n(x.mp)}</td><td>${n(x.inflacion)}</td></tr>`).join('')}</tbody></table></div></details>
<p class="aviso">El rendimiento sale del valor de Mercado Fondo Clase A, el fondo donde Mercado Pago invierte la plata, y es aproximado: faltan los datos de algunos días. La inflación es la del INDEC. Lo que pasó no asegura lo que va a pasar.</p>
<h2>Billetera, cuenta remunerada o plazo fijo</h2>
<h3>Billetera con fondo</h3><p>Mercado Pago, Personal Pay y otras ponen tu plata en un fondo común de inversión. Rinde todos los días y la usás cuando querés. La tasa se mueve a diario y nadie la garantiza.</p>
<h3>Cuenta remunerada</h3><p>El banco o la billetera te paga una tasa fija por la plata que dejás en la cuenta. También está siempre a mano, pero casi todas pagan solo hasta un tope. Algunas piden cobrar el sueldo ahí o hacer compras.</p>
<h3>Plazo fijo</h3><p>Dejás la plata quieta por 30 días o más y sabés desde el principio cuánto vas a cobrar. Si la necesitás antes, tenés que esperar.</p>
<h2>Un ejemplo</h2>
<p>Tenés $ 1.000.000 por 30 días. Un plazo fijo con una TNA de 24 % te da $ 19.726. Una cuenta que paga 25 %, pero solo hasta $ 500.000, te da unos $ 10.380: la tasa es más alta y ganás casi la mitad. Con una inflación de 2 % en el mes, para no perder tendrías que ganar $ 20.000.</p>
<h2>Otras cuentas que te pueden servir</h2>
<ul><li><a href="../general/plazo-fijo.html">Calculadora de plazo fijo</a>, con la tasa que vos quieras.</li><li><a href="mercado-pago-rendimiento.html">Cuánto rinde tu plata en Mercado Pago</a>.</li><li><a href="dolar-o-plazo-fijo.html">¿Dólar o plazo fijo?</a> Hasta dónde tiene que subir el dólar para empatar.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([p, r]) => `<h3>${p}</h3><p>${r}</p>`).join('')}</section>`;
const fijo = t => t.replace(/\$ (?=\d)/g, '$\u00a0').replace(/(\d) %/g, '$1\u00a0%'); // que el signo no quede en otro renglón
module.exports = { 'ar/donde-rinde-mas': { html: fijo(html), faq, meta: 'Compará cuánto pagan hoy Mercado Pago, Ualá, Naranja X, otras billeteras, cuentas y plazos fijos. Poné tu monto y mirá si le ganás a la inflación.' } };
