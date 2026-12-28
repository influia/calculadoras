/* Texto fijo de ar/cuando-cobro.html. Las fechas y los montos salen de assets/js/paises/ar-anses.js */
'use strict';
module.exports = (C, { esc, fechaLarga, tarjetaCalc }) => {
  const A = C.anses, meses = Object.keys(A.CALENDARIO), mes = Object.keys(A.MONTOS).pop(), m = A.MONTOS[mes], cal = A.CALENDARIO[mes];
  const $ = n => C.fmt(n, 'dinero', 'ar').replace(/\s/g, '\u00a0');
  const cerca = n => 'cerca de $\u00a0' + (Math.floor(n / 100) * 100).toLocaleString('es-AR');
  const familiar = m.aproximado ? cerca : $;
  const nombre = k => new Date(k + '-15T12:00:00').toLocaleDateString('es-AR', { month: 'long' });
  const mesAnio = `${nombre(mes)} de ${mes.slice(0, 4)}`, Mes = nombre(mes)[0].toUpperCase() + nombre(mes).slice(1);
  const dia = (k, d) => new Date(`${k}-${String(d).padStart(2, '0')}T12:00:00`).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric' });
  const tabla = (cab, filas) => `<div class="tabla-ancha cotizaciones"><table><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const rango = l => `${l[0]} al ${l[l.length - 1]}`;
  const conAUH = A.AUH_CONFIRMADO.includes(mes);
  const faq = [
    ['¿Esta página es de ANSES?', 'No. Todacuenta es un sitio independiente. Juntamos fechas y montos públicos para que los encuentres rápido. Para trámites, reclamos o tu recibo, entrá a anses.gob.ar o llamá al 130.'],
    ['¿Qué número del DNI tengo que mirar?', 'El último. Si tu DNI es 12.345.678, termina en 8. No uses el último número del CUIL, que puede ser otro.'],
    ['¿A quién le corresponde el bono de $\u00a070.000?', `En ${mesAnio}, completo a quienes cobran hasta la mínima, a la PUAM y a las pensiones no contributivas. Si cobrás un poco más que la mínima, te pagan lo que falta para llegar a ${$(m.minimo + m.bono)}. La AUH no lo tiene.`],
    ['¿Por qué hay dos calendarios de jubilados?', 'ANSES paga primero los haberes más bajos y después los que superan ese primer grupo. Si cobrás apenas más que la mínima, confirmá en Mi ANSES cuál de los dos te toca.'],
    ['¿Por qué no aparecen todas las fechas de AUH del año?', 'La resolución con el calendario anual fija las fechas de jubilaciones y pensiones, no las de AUH, embarazo y SUAF. Cargamos esas fechas a medida que se anuncian.'],
    ['¿Tengo que ir a cobrar ese mismo día?', 'No. Es el primer día en que la plata está disponible.']
  ];
  const jubilacion = C.defs['ar/jubilacion'], poder = C.defs['general/poder-adquisitivo'], fijo = C.defs['general/plazo-fijo'];
  return { faq, mesAnio, html: `<main class="envoltura dolar anses">
<section class="calc-cab"><div class="migas"><a href="../index.html">Inicio</a> › Cuándo y cuánto cobro</div><h1>Cuándo y cuánto cobro de ANSES</h1><p>Elegí qué cobrás y el último número de tu DNI. Te mostramos el día y el monto.</p><p class="aviso">Todacuenta es un sitio independiente, no es la página de ANSES. No te pedimos claves ni datos personales.</p></section>
<div class="dos cobro"><form class="escenario" id="an-form"><p>Buscá tu fecha en las tablas de abajo.</p></form><div class="resultado" id="an-res" aria-live="polite"></div></div>
<section id="an-anio"></section>
<section id="fechas"><h2>Fechas de cobro de ${mesAnio}</h2><h3>${conAUH ? 'Jubilación mínima, PUAM, AUH, embarazo y SUAF' : 'Jubilación mínima y PUAM'}</h3>
${tabla(['DNI terminado en', 'Desde el'], cal.minima.map((d, i) => [i, dia(mes, d)]))}
<h3>Más de la mínima y pensiones no contributivas</h3>
${tabla(['DNI terminado en', 'Más de la mínima', 'No contributivas'], cal.mas.map((d, i) => [`${i * 2} y ${i * 2 + 1}`, dia(mes, d), dia(mes, cal.pnc[i])]))}</section>
<section id="montos"><h2>Montos de ${mesAnio}</h2><p>Jubilaciones, pensiones y asignaciones suben ${m.movilidad.toLocaleString('es-AR')}\u00a0% en ${nombre(mes)}. Son montos antes de los descuentos.</p>
${tabla(['Beneficio', 'Monto', 'Con bono'], [['Jubilación mínima', $(m.minimo), $(m.minimo + m.bono)], ['Jubilación máxima', $(m.maximo), 'Sin bono'], ['PUAM', $(m.puam), $(m.puam + m.bono)], ['Pensión por invalidez o vejez', $(m.pnc), $(m.pnc + m.bono)], ['Pensión para madres de siete hijos', $(m.minimo), $(m.minimo + m.bono)], ['AUH por hijo', familiar(m.auh), 'Sin bono'], ['AUH por hijo con discapacidad', familiar(m.auhDisc), 'Sin bono']])}
<p class="aviso">${m.aproximado ? 'Los montos de AUH son aproximados: aplicamos el aumento a los de diciembre, hasta tener los oficiales. ' : ''}Revisado el ${fechaLarga(m.revisado)}.</p></section>
<section id="calendario"><h2>Calendario ${mes.slice(0, 4)}, mes por mes</h2><p>Del primer al último día de pago de cada grupo. Para ver tu día, tocá tu número arriba.</p>
${tabla(['Mes', 'Mínima y PUAM', 'Más de la mínima', 'No contributivas'], meses.map(k => { const c = A.CALENDARIO[k]; return [nombre(k)[0].toUpperCase() + nombre(k).slice(1) + (/-(06|12)$/.test(k) ? '<small>Con aguinaldo</small>' : ''), rango(c.minima), rango(c.mas), rango(c.pnc)]; }))}</section>
<section class="guia"><h2>Preguntas frecuentes</h2>${faq.map(([p, r]) => `<h3>${esc(p)}</h3><p>${esc(r)}</p>`).join('')}</section>
<section><h2>También te puede servir</h2><div class="tarjetas">${[jubilacion, poder, fijo].filter(Boolean).map(d => tarjetaCalc(d, '../')).join('')}</div></section>
<section class="fuente"><strong>De dónde salen los datos:</strong> fechas de jubilaciones y pensiones de la <a href="https://www.boletinoficial.gob.ar/detalleAviso/primera/351088/20261201" target="_blank" rel="noopener">Resolución ANSES 329/2026</a>, y bono del <a href="https://www.boletinoficial.gob.ar/detalleAviso/primera/352241/20261223" target="_blank" rel="noopener">Decreto 1524/2026</a>. Las fechas de AUH y los montos de ${nombre(mes)} salen de lo publicado en los medios y del aumento anunciado. Pueden cambiar: tu fecha y tu recibo definitivos están en <a href="https://www.anses.gob.ar/" target="_blank" rel="noopener">Mi ANSES</a>.</section>
</main>` };
};
