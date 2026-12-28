/* Texto fijo de ar/inflacion-y-sueldo.html. Los datos del mes los pone ar-sueldo-inflacion.js en el navegador. */
'use strict';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const faq = [
  ['¿Uso el sueldo en mano o el bruto?', 'Cualquiera de los dos, pero el mismo en las dos fechas. Si pagás Ganancias, el resultado puede cambiar un poco entre uno y otro, porque el descuento no sube siempre al mismo ritmo que el sueldo.'],
  ['¿Cuento el aguinaldo, las horas extra o los bonos?', 'Mejor no. Compará dos meses comunes, sin pagos que cobrás de vez en cuando. Si en uno sumás el aguinaldo y en el otro no, la cuenta no sirve.'],
  ['¿Por qué no se cuenta la inflación de este mes?', 'Porque todavía no se conoce. El INDEC la publica a mediados del mes siguiente. Cuando sale, la página la suma sola.'],
  ['¿Mi empleador está obligado a igualar la inflación?', 'En general no. El piso lo marcan el convenio de tu actividad y el salario mínimo. Si tu sueldo está por debajo del convenio, podés reclamar la diferencia: consultá con tu sindicato o con un abogado laboral.'],
  ['¿Sirve para una jubilación?', 'Sí, la cuenta es la misma: poné el haber de antes y el de ahora. En la sección <a href="cuando-cobro.html">Cuándo y cuánto cobro</a> están los montos de ANSES.'],
  ['¿Qué es el sueldo promedio que muestran?', 'Es el RIPTE, que publica la Secretaría de Trabajo. Mide la remuneración bruta promedio de los trabajadores registrados con cierta continuidad en su empleo. No incluye a quienes trabajan en negro ni a los monotributistas.']
];
const plano = s => s.replace(/<[^>]+>/g, '');
const espera = '<p class="aviso">Buscando los datos…</p>';
const necesario = 800000 * 1.019 * 1.022 * 1.015, miles = n => Math.round(n).toLocaleString('es-AR');
module.exports = {
  'ar/inflacion-y-sueldo': {
    meta: 'Calculá cuánto perdió tu sueldo contra la inflación en Argentina, cuánto tendrías que ganar hoy y qué aumento necesitás para empatar.',
    faq: faq.map(([q, a]) => [q, plano(a)]),
    html: `<div id="guia"><section class="inflacion"><h2>Qué aumento necesitás según cuándo fue el último</h2><p>Buscá el mes en que te aumentaron por última vez. Ahí está cuánto subieron los precios desde entonces.</p><div id="sueldo-aumentos">${espera}</div>
<h2>Cómo le va al sueldo promedio</h2><p>Para saber si te pasa solo a vos: el sueldo promedio de los trabajadores registrados, comparado con los precios.</p><div class="fichas-dolar" id="sueldo-fichas">${espera}</div><div class="panel-dolar" id="sueldo-promedio">${espera}</div><div id="sueldo-tabla"></div>
<p>La inflación de cada mes está en <a href="alquileres.html">Alquileres e inflación</a>.</p></section>
<section class="guia"><h2>Cómo se calcula</h2><p>Que tu sueldo haya subido no quiere decir que ganes más. Si los precios subieron más que tu sueldo, con la plata de hoy comprás menos que antes.</p>
<ol><li>Escribí un sueldo anterior y en qué mes lo cobrabas.</li><li>Escribí el sueldo de hoy.</li><li>Mirá cuánto tendrías que ganar para comprar lo mismo y cuánto te falta.</li></ol>
<h2>Ejemplo</h2><p>En agosto de 2026 ganabas $ 800.000 y en noviembre seguís ganando lo mismo. Se cuentan septiembre (1,9 %), octubre (2,2 %) y noviembre (1,5 %). Los porcentajes se multiplican, así que los precios subieron 5,7 %. Para comprar lo mismo tendrías que ganar $ ${miles(necesario)}: te faltan $ ${miles(necesario - 800000)} por mes.</p>
<h2>Si vas a pedir un aumento</h2><ul><li>Llevá el número: «desde mi último aumento los precios subieron tanto».</li><li>Separá las dos cosas: empatar con la inflación es quedar igual que antes. Un aumento de verdad es lo que va por encima.</li><li>Preguntá cuándo es la próxima revisión. Un buen aumento una vez por año puede dejarte atrás durante varios meses.</li><li>Fijate qué dice tu convenio y cuánto te queda en mano con la <a href="sueldo-neto.html">calculadora de sueldo neto</a>.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('')}</section></div>`
  }
};
