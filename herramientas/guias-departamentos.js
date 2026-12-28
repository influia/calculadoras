/* Texto fijo de las páginas de departamentos de Bolivia (lo lee Google). Se arma con los mismos
   datos que usan las calculadoras; los ejemplos salen de calcular() con los valores iniciales. */
'use strict';

module.exports = function (C) {
  const Z = C.zonas.bo, limpio = s => String(s).replace(/<[^>]+>/g, '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tabla = (cab, filas) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const preguntas = faq => '<h2>Preguntas frecuentes</h2>' + faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  const ejemplo = d => limpio(d.calcular(Object.fromEntries(d.campos.map(c => [c.id, c.valor]))).explicacion.join(' '));
  const calendario = (p, a) => tabla(['Feriado', 'Cae'], Z.feriados(p, a).map(f => [esc(f.nombre), Z.larga(f.fecha)]));

  const enlace = p => `<a href="${p.id}/index.html">${p.nombre}</a>`;

  const TEMAS = {
    herencias: () => ({
      h: 'Tasas según el parentesco',
      intro: ['Cuando recibís una casa, un terreno, un vehículo u otro bien registrable por herencia o donación, pagás un impuesto a la Gobernación del departamento donde está registrado el bien. Aparte se paga el 3 % de IT, que es nacional.'],
      t: tabla(['Quién recibe', 'Tasa'], Object.values(Z.PARENTESCO).map(([t, n]) => [esc(n), t + ' %']))
        + '<h2>Qué ley rige en cada departamento</h2><p>Las tasas son las mismas en los nueve, pero cada Gobernación puede fijar sus plazos y rebajas. Cochabamba, por ejemplo, descuenta un 15 % a quien paga en los primeros 15 días. Donde no encontramos publicada una ley propia usamos la Ley 843: confirmá las tasas en la Gobernación.</p>'
        + tabla(['Departamento', 'Norma'], Z.lista.map(p => [enlace(p), esc(p.ley ? p.ley.t : 'Ley 843 nacional')])),
      faq: [
        ['¿Cuánto tiempo tengo para pagar?', 'La regla general es de 90 días desde la declaratoria de herederos y de 5 días hábiles en las donaciones. En Cochabamba son 30 días calendario. Confirmá la fecha exacta en la Gobernación.'],
        ['¿Sobre qué valor se calcula?', 'En inmuebles y vehículos se usa la base que figura en el impuesto anual, no el precio de mercado.'],
        ['¿Qué hago primero?', 'Tramitá la declaratoria de herederos en una notaría. Con ese documento liquidás el impuesto y después inscribís el bien a tu nombre.'],
        ['¿Y si heredo bienes en dos departamentos?', 'Cada bien paga en el departamento donde está registrado. Hacé una cuenta por cada uno.']
      ]
    }),
    'dias-habiles': () => ({
      h: 'El feriado propio de cada departamento',
      intro: ['Todos los departamentos comparten los feriados nacionales y suman uno propio, el de su aniversario. Ese día se trabaja normalmente en los demás, así que un plazo en días hábiles puede vencer en otra fecha según dónde estés.', 'Si el aniversario cae en domingo, el feriado pasa al lunes. Si cae en sábado, no se traslada.'],
      t: tabla(['Departamento', 'Qué se recuerda', 'En 2027', 'En 2028'], Z.lista.map(p => [enlace(p), esc(p.feriado[2]), ...[2027, 2028].map(a => Z.larga(Z.feriados(p, a).find(f => f.propio).fecha).replace(/ de \d{4}$/, ''))]))
        + '<h2>Feriados nacionales de 2027</h2>' + tabla(['Feriado', 'Cae'], Z.feriados(Z.lista[0], 2027).filter(f => !f.propio).map(f => [esc(f.nombre), Z.larga(f.fecha)])),
      faq: [
        ['¿Cuánto me pagan si trabajo un feriado?', 'El feriado trabajado se paga con el 100 % de recargo. Vale también para el del departamento.'],
        ['¿Qué departamento elijo si trabajo en otro?', 'El del lugar donde trabajás o donde se hace el trámite, no el de tu domicilio.'],
        ['¿Puede haber más feriados?', 'Sí. El Gobierno puede agregar días por decreto, como hizo en 2026 con el 5 de junio y el 7 de agosto. También hay asuetos municipales, que no están incluidos.']
      ]
    }),
    'regimen-simplificado': () => ({
      h: 'Cuotas en la zona franca',
      intro: ['Los pequeños negocios de la Zona Franca de Cobija pagan el 40 % de la cuota del Régimen Simplificado. Las categorías, los topes de ventas y las fechas de pago son iguales a las del resto del país.'],
      t: tabla(['Capital', 'En Cobija', 'Resto del país'], C.paises.bo.datos.rts.categorias.map((c, i) => [`Bs ${c[1].toLocaleString('es-BO')} a ${c[2].toLocaleString('es-BO')}`, 'Bs ' + [19, 36, 59, 63, 80, 140][i], 'Bs ' + c[3]])),
      faq: [
        ['¿Vale para todo Pando?', 'No, solo para los negocios dentro de la zona franca de Cobija.'],
        ['¿Cuándo se paga?', 'Hasta el día 10 de marzo, mayo, julio, septiembre, noviembre y enero.'],
        ['¿Las cuotas son oficiales?', 'Confirmamos las de la primera y la última categoría. Las demás salen de aplicar el 40 % a la tabla general: verificalas en Impuestos Nacionales.']
      ]
    })
  };

  return {
    calculadora(d) {
      const tema = TEMAS[d.tema || d.id];
      if (!tema) return null;
      const t = tema();
      return {
        meta: limpio(d.desc), faq: t.faq,
        html: `<section class="guia" id="guia"><h2>${esc(t.h)}</h2>${t.intro.map(x => `<p>${esc(x)}</p>`).join('')}${t.t}<h2>Ejemplo</h2><p>${esc(ejemplo(d))}</p>${preguntas(t.faq)}</section>`
      };
    },
    mapa() {
      const herencias = Z.lista.map(p => [`<a href="${p.id}/index.html">${p.nombre}</a>`, esc(p.capital), p.fecha, p.ley ? 'Sí' : 'No la encontramos']);
      return `<section class="guia" id="guia"><h2>Qué cambia de un departamento a otro</h2>
        <p>En Bolivia la mayoría de los impuestos y todas las reglas de trabajo son nacionales: valen igual en los nueve departamentos. Lo que cambia es el impuesto a las herencias y donaciones, que cobra cada Gobernación, y el feriado propio de cada departamento.</p>
        ${tabla(['Departamento', 'Capital', 'Feriado propio', 'Ley propia de herencias'], herencias)}
        <p>En Cobija, además, los pequeños comercios de la zona franca pagan una cuota reducida del Régimen Simplificado.</p></section>`;
    },
    departamento(p) {
      return `<section class="guia" id="guia"><h2>Lo propio de ${p.nombre}</h2>
        <p>La capital es ${esc(p.capital)}. El feriado departamental es el ${p.fecha}, por ${p.feriado[2]}.</p>
        <p>${p.ley ? `El impuesto a las herencias y donaciones se rige por la ${p.ley.t}.` : 'Para herencias y donaciones usamos las tasas de la ley nacional, porque no encontramos publicada una ley propia.'} Las tasas son del 1 % entre padres, hijos y cónyuges, 10 % entre hermanos y sus descendientes, y 20 % en los demás casos.${p.ley && p.ley.pronto ? ` Si pagás en los primeros ${p.ley.pronto} días hay un ${p.ley.pronto} % de rebaja.` : ''}</p>
        ${p.limites ? `<p>${p.nombre} limita con ${p.limites}. ${p.frontera ? `En lugares como ${p.frontera}, quienes trabajan a menos de 50 kilómetros de la frontera cobran un 20 % más de sueldo por el subsidio de frontera.` : 'Quienes trabajan a menos de 50 kilómetros de la frontera cobran un 20 % más de sueldo por el subsidio de frontera.'}</p>` : ''}
        <h2>Feriados de 2027</h2>${calendario(p, 2027)}</section>`;
    }
  };
};
