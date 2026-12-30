/* Página cu/aduana.html: se arma la lista de lo que se lleva o se manda y dice cuánto se paga en la Aduana. Cuentas y valores: cu-aduana.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util, A = U.aduana, { D, $f, n, usd } = U;
  const $ = id => document.getElementById(id), CLAVE = 'calc:aduana-cu', REAL = D.cambio.usd.informal[1];
  let est = { como: 'n', kg: 15, libre: 10, cosas: { celular: 1, arrocera: 1 } };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const valorCosas = () => Object.entries(est.cosas).reduce((t, [k, c]) => t + A.articulos[k][1] * c, 0);
  const total = () => valorCosas() + est.kg * A.kg;

  function lista() {
    const f = Object.entries(est.cosas);
    $('ad-lista').innerHTML = f.length ? `<ul class="ga-lista">${f.map(([k, c]) => { const [t, v, m] = A.articulos[k]; return `<li><span class="ga-n">${t}</span><strong>${usd(v * c)}</strong><small>${c} × ${n(v)} dólares${c >= m ? '. Es el máximo por persona' : ''}</small><span class="botones"><button type="button" class="sec" data-menos="${k}" aria-label="Quitar uno: ${t}">−</button> <button type="button" class="sec" data-mas="${k}" aria-label="Agregar uno: ${t}"${c >= m ? ' disabled' : ''}>+</button></span></li>`; }).join('')}</ul>` : '<p>Todavía no agregaste equipos.</p>';
  }
  const linea = (l, v, s) => `<tr><th scope="row">${l}</th><td><strong>${v}</strong></td><td>${s}</td></tr>`;
  function resultado() {
    const x = total(), caja = $('ad-r');
    const m = { n: A.equipaje(x, false), r: A.equipaje(x, true), p: A.envio(x) }, r = m[est.como], envio = est.como === 'p', real = r.cup / REAL;
    /* En un envío lo que pasa de 500 dólares no entra en el mismo paquete */
    const partes = Math.max(1, Math.ceil(x / A.envioTope)), sirve = envio && partes > 1;
    if (!x) { caja.innerHTML = '<p>Agrega cosas a la lista para ver cuánto pagarías.</p>'; $('ad-compara').innerHTML = ''; return; }
    let h = `<p class="principal-l">${r.sobra && !envio ? 'Por la parte personal pagas' : 'En la Aduana pagas'}</p><p class="principal">${$f(r.cup)}</p><p>${r.cup ? `Al precio real del dólar son unos <strong>${usd(real)}</strong>.` : 'No llega al mínimo, así que no pagas nada.'} Tu lista vale ${usd(x)} para la Aduana.</p>`;
    if (!envio && r.sobra) h += `<p class="diferencia">Te pasas de 1,000 dólares por <strong>${usd(r.sobra)}</strong>. Esa parte entra como comercial y paga hasta <strong>${usd(r.imp + r.serv)}</strong>, en dólares.</p>`;
    if (sirve) h += `<p class="diferencia">Un paquete personal llega hasta 500 dólares. Lo tuyo son <strong>${partes} paquetes</strong> por separado.</p>`;
    if (est.libre > 0) h += `<p>${envio ? (est.libre <= 20 ? `Los ${n(est.libre)} kg de comida, aseo y medicinas no pagan si van solos, en otro paquete.` : 'Un paquete de comida, aseo y medicinas no paga hasta 20 kg. Divide lo tuyo en varios.') : `Los ${n(est.libre)} kg de comida, aseo y medicinas no pagan, si van en bultos separados del resto.`}</p>`;
    caja.innerHTML = h + `<p class="aviso">La Aduana puede contar otro valor si tu artículo es distinto o si ve cantidades de negocio. No incluye lo que cobra la aerolínea o la agencia.</p>`;
    const env = Array.from({ length: partes }, (_, i) => A.envio(Math.min(A.envioTope, x - i * A.envioTope))).reduce((t, e) => t + e.cup, 0), eq = e => `${$f(e.cup)}${e.sobra ? ` y ${usd(e.imp + e.serv)}` : ''}`, enUsd = e => usd(e.cup / REAL + (e.imp || 0) + (e.serv || 0));
    $('ad-compara').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Cómo entra</th><th scope="col">Se paga</th><th scope="col">En dólares reales</th></tr></thead><tbody>${linea('En la maleta de un residente, primera vez en el año', eq(m.r), enUsd(m.r))}${linea('En la maleta de un visitante', eq(m.n), enUsd(m.n))}${linea(partes > 1 ? `Por envío, en ${partes} paquetes` : 'Por envío, en un paquete', $f(env), usd(env / REAL))}</tbody></table></div>`;
  }
  const pintar = () => { lista(); resultado(); guardar(); };

  C.paginaAduanaCu = () => {
    C.fijarPais('cu'); C.paginaTexto('../');
    try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && g.cosas) est = Object.assign(est, g, { cosas: Object.fromEntries(Object.entries(g.cosas).filter(([k, c]) => A.articulos[k] && c > 0)) }); } catch (e) {}
    $('ad-que').innerHTML = '<option value="">Elige para agregar</option>' + Object.entries(A.articulos).sort((a, b) => a[1][0].localeCompare(b[1][0], 'es')).map(([k, x]) => `<option value="${k}">${x[0]}: ${n(x[1])} dólares</option>`).join('');
    $('ad-como').value = est.como; $('ad-kg').value = est.kg || ''; $('ad-libre').value = est.libre || '';
    $('ad-panel').hidden = $('ad-cuadro').hidden = false;
    $('ad-valores').innerHTML = `<div class="tabla-ancha"><table><thead><tr><th scope="col">Artículo</th><th scope="col">Valor en dólares</th><th scope="col">Máximo por persona</th></tr></thead><tbody>${Object.values(A.articulos).map(x => `<tr><th scope="row">${x[0]}</th><td>${n(x[1])}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table></div>`;
    $('ad-como').addEventListener('change', e => { est.como = e.target.value; pintar(); });
    for (const [i, k] of [['ad-kg', 'kg'], ['ad-libre', 'libre']]) $(i).addEventListener('input', e => { est[k] = Math.max(0, Math.min(500, C.leerNumero(e.target.value) || 0)); pintar(); });
    $('ad-que').addEventListener('change', e => { const k = e.target.value; if (k) est.cosas[k] = Math.min(A.articulos[k][2], (est.cosas[k] || 0) + 1); e.target.value = ''; pintar(); });
    $('ad-lista').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const s = b.dataset.mas, q = b.dataset.menos;
      if (s) est.cosas[s] = Math.min(A.articulos[s][2], est.cosas[s] + 1); if (q && --est.cosas[q] < 1) delete est.cosas[q];
      pintar(); const f = $('ad-lista').querySelector(s ? `[data-mas="${s}"]:not(:disabled)` : `[data-menos="${q}"]`) || $('ad-que'); f.focus();
    });
    pintar();
  };
})();
