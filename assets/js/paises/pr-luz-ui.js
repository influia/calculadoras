/* Página pr/luz.html: la factura de LUMA, los aparatos y las placas solares. Las tarifas están en D.luz (pr.js) y se cambian cada tres meses. */
(function () {
  'use strict';
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const C = window.Calc, U = C.paises.pr.util, { $f, n, D, luz, kwhPrecio, pago } = U, CLAVE = 'calc:luz-pr';
  const $ = id => document.getElementById(id), num = (v, a, b) => { const x = parseFloat(v); return x >= a && x <= b ? x : null; };
  const est = { kwh: 800, cubre: 100, vatio: 3.25, bateria: 14000, tasa: 7, anios: 15 };
  const con = (k, f) => D.luz.fijo + k * (D.luz.base + f);
  /* nombre, vatios, horas por mes */
  const APARATOS = [['Aire común de 12,000 BTU, 8 horas por noche', 1000, 240], ['Aire inverter de 12,000 BTU, 8 horas por noche', 600, 240], ['Calentador de agua, 1 hora por día', 4000, 30], ['Nevera', 80, 730], ['Secadora, 3 tandas por semana', 3000, 13], ['Estufa eléctrica, 1 hora por día', 2000, 30], ['Televisor, 6 horas por día', 100, 180], ['Abanico, 10 horas por día', 60, 300], ['Lavadora, 4 tandas por semana', 500, 17]];

  function factura() {
    const k = est.kwh, t = luz(k), h = D.luz.historia, antes = con(k, h[h.length - 2][1]), partes = [['Combustible y otros factores', k * D.luz.factores], ['Tarifa base', k * D.luz.base], ['Cargo fijo', D.luz.fijo]];
    $('pl-factura').innerHTML = `<p class="principal-l">Pagas por mes</p><p class="principal">${$f(t)}</p><dl class="datos">${partes.map(([l, v]) => `<div><dt>${l}</dt><dd>${$f(v)}</dd></div>`).join('')}</dl><p>Cada kilovatio de más o de menos cambia tu factura en ${n(kwhPrecio * 100, 1)} centavos. ${antes > t ? `Con los factores del trimestre anterior pagabas <strong>${$f(antes - t)}</strong> más.` : `Es ${$f(t - antes)} más que el trimestre anterior.`}</p>`;
    $('pl-historia').innerHTML = h.map(([l, f], i) => { const x = con(k, f), a = i && con(k, h[i - 1][1]); return `<div class="ficha-dolar"><h3>${l}</h3><p class="grande">${$f(x)}</p><p>${i ? `${x > a ? '▲ Sube' : '▼ Baja'} ${n(Math.abs(x / a - 1) * 100, 1)}% contra el trimestre anterior.` : `${n(k, 0)} kWh por mes.`}</p></div>`; }).join('');
  }
  function aparatos() {
    const l = APARATOS.map(([a, w, h]) => [a, w * h / 1000 * kwhPrecio]).sort((a, b) => b[1] - a[1]);
    $('pl-aparatos').innerHTML = `<ol class="ranking">${l.map(([a, v]) => `<li><em>${a}</em><i><b style="width:${v / l[0][1] * 100}%"></b></i><span>${$f(v)}</span></li>`).join('')}</ol>`;
  }
  function solar() {
    const k = est.kwh * est.cubre / 100, kw = Math.ceil(k * 12 / 1600 * 10) / 10, placas = kw * 1000 * est.vatio, total = placas + est.bateria, ahorro = k * kwhPrecio, c = pago(total, est.tasa / 1200, est.anios * 12), queda = luz(est.kwh) - ahorro, d = luz(est.kwh) - queda - c, anios = total / (ahorro * 12);
    $('pl-solar').innerHTML = `<p class="principal-l">${d >= 0 ? 'Con préstamo, te ahorras por mes' : 'Con préstamo, pagas de más por mes'}</p><p class="principal">${$f(Math.abs(d))}</p><dl class="datos">${[['Sistema que necesitas', n(kw, 1) + ' kW'], ['Costo de las placas', $f(placas)], est.bateria && ['Batería', $f(est.bateria)], ['Pago del préstamo', $f(c)], ['Tu factura de LUMA quedaría en', $f(queda)], ['Hoy pagas', $f(luz(est.kwh))], ['Comprándolo de contado se paga en', n(anios, 1) + ' años']].filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${d >= 0 ? `Mientras pagas el préstamo ya gastas menos que hoy, y después de ${est.anios} años te queda casi todo el ahorro.` : `Durante ${est.anios} años pagas más que hoy${est.bateria ? '. La batería no baja la factura: se paga por tener luz en los apagones' : ''}. Prueba más años, sin batería o un precio mejor por vatio.`} Si la luz sube, las placas convienen más; si baja, menos.</p>`;
  }
  const todo = () => { factura(); solar(); document.querySelectorAll('[data-kwh]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.kwh === est.kwh)); };

  C.paginaLuzPr = () => {
    C.fijarPais('pr'); C.paginaTexto('../');
    Object.assign(est, leer(CLAVE, {}));
    $('pl-fecha').textContent = `Tarifa residencial de LUMA, ${D.luz.trimestre}`;
    [['kwh', 1, 10000], ['vatio', 1, 8], ['bateria', 0, 60000], ['tasa', 0, 25]].forEach(([k, a, b]) => { const e = $('pl-' + k); e.value = est[k]; e.addEventListener('input', () => { const v = num(e.value, a, b); if (v != null) { est[k] = v; escribir(CLAVE, est); todo(); } }); });
    ['cubre', 'anios'].forEach(k => { const e = $('pl-' + k); e.value = est[k]; e.addEventListener('change', () => { est[k] = +e.value; escribir(CLAVE, est); solar(); }); });
    document.querySelectorAll('[data-kwh]').forEach(b => b.addEventListener('click', () => { est.kwh = +b.dataset.kwh; $('pl-kwh').value = est.kwh; escribir(CLAVE, est); todo(); }));
    aparatos(); todo();
  };
})();
