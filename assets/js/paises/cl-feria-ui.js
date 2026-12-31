/* Página cl/feria-o-super.html: compara feria, supermercado, carnicería y panadería en cada región.
   Los datos los arma cada semana herramientas/feria-cl.py (ODEPA) y quedan en la rama "datos-cl". */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:feria';
  const BASE = window.CHILE_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-cl/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pesos = n => '$' + Math.round(n).toLocaleString('es-CL', { useGrouping: 'always' });
  const LUGARES = ['súper', 'feria', 'carnicería', 'panadería'], EN = ['el súper', 'la feria', 'la carnicería', 'la panadería'];
  const GRUPOS = ['Frutas', 'Verduras', 'Huevos', 'Carne de vacuno', 'Pollo, cerdo y otras', 'Pan', 'Legumbres'];
  /* La compra con la que se abre la página: [producto, cantidad] */
  const TIPICA = { 'Papa Asterix': 2, Tomate: 2, Cebolla: 1, Zanahoria: 1, 'Lechuga escarola': 1, 'Zapallo camote': 1, 'Limón': 1, 'Plátano': 2, 'Manzana Fuji royal': 1, 'Palta Hass': 1, 'Huevos de color de primera': 1, Marraqueta: 2, 'Trutro entero de pollo': 2, 'Posta rosada': 1 };
  let dat, prod = [], est = { region: 'Metropolitana', grupo: 1, lista: { ...TIPICA }, ejemplo: true };

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const barato = p => p.reduce((m, x, i) => x && (m < 0 || x < p[m]) ? i : m, -1);
  const medida = u => u === 'kilo' ? 'el kilo' : u === 'unidad' ? 'cada uno' : u === 'docena' ? 'la docena' : 'la ' + u;
  const laRegion = r => r === 'Metropolitana' ? 'la Región Metropolitana' : r;
  const mediana = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  function elegirRegion() {
    prod = dat.regiones.find(r => r[0] === est.region)[1].map(p => ({ n: p[0], u: p[1], g: p[2], p: p.slice(3, 7), c: p[7] }));
    const hay = GRUPOS.map((g, i) => prod.some(p => p.g === i));
    if (!hay[est.grupo]) est.grupo = hay.indexOf(true);
    $('fe-grupos').innerHTML = GRUPOS.map((g, i) => hay[i] ? `<button type="button" class="sec" data-grupo="${i}" aria-pressed="${i === est.grupo}">${g}</button>` : '').join('');
    lista(); total(); cambios(); titular();
  }
  function lista() {
    $('fe-lista').innerHTML = prod.filter(p => p.g === est.grupo).map(p => {
      const m = barato(p.p), k = est.lista[p.n] || 0;
      return `<li><span class="ga-n">${esc(p.n)} <small>${medida(p.u)}</small></span><span class="ch-cant"><button type="button" class="sec" data-menos="${esc(p.n)}" aria-label="Quitar ${esc(p.n)}"${k ? '' : ' disabled'}>−</button><b>${k}</b><button type="button" class="sec" data-mas="${esc(p.n)}" aria-label="Agregar ${esc(p.n)}">+</button></span>
        <span class="fe-precios">${p.p.map((x, i) => x ? `<span${i === m ? ' class="gana"' : ''}>${LUGARES[i][0].toUpperCase() + LUGARES[i].slice(1)} <b>${pesos(x)}</b></span>` : '').join('')}</span></li>`;
    }).join('');
  }
  function total() {
    const l = prod.filter(p => est.lista[p.n]), sin = Object.keys(est.lista).filter(n => est.lista[n] && !prod.some(p => p.n === n));
    $('fe-cuenta').textContent = l.length ? `(${l.length === 1 ? '1 producto' : `${l.length} productos`})` : '';
    $('fe-atajo').hidden = !l.length;
    if (!l.length) { $('fe-total').innerHTML = '<p>Agrega productos con el botón + y aquí verás dónde comprar cada cosa.</p>'; return; }
    const s = l.reduce((t, p) => t + p.p[0] * est.lista[p.n], 0), lugares = LUGARES.map(() => []);
    l.forEach(p => lugares[barato(p.p)].push(p));
    const suma = (ps, i) => ps.reduce((t, p) => t + p.p[i] * est.lista[p.n], 0), mejor = lugares.reduce((t, ps, i) => t + suma(ps, i), 0), dif = s - mejor;
    $('fe-atajo').innerHTML = `Tu compra: <strong>${pesos(mejor)}</strong>${dif >= 1 ? `, ${pesos(dif)} menos que en el súper` : ''}. <span>Ver dónde comprar</span>`;
    const usados = lugares.map((ps, i) => ps.length ? i : -1).filter(i => i >= 0).sort((a, b) => suma(lugares[b], b) - suma(lugares[a], a));
    const cant = p => p.u === 'kilo' ? `${est.lista[p.n]} kg` : p.u === 'unidad' ? `${est.lista[p.n]}` : `${est.lista[p.n]} × ${p.u}`;
    $('fe-total').innerHTML = (dif >= 1 ? `<p class="principal-l">Comprando cada cosa donde cuesta menos</p><p class="principal">${pesos(mejor)}</p><p>Gastas <strong>${pesos(dif)}</strong> menos que en el súper, donde todo costaría ${pesos(s)}. Es ${Math.round(dif / s * 100)}% de ahorro.</p>`
      : `<p class="principal-l">Todo en el súper</p><p class="principal">${pesos(s)}</p><p>Para esta lista, en ${esc(laRegion(est.region))} el súper es lo más barato.</p>`)
      + usados.map(i => `<div class="fe-lugar"><h3>En ${EN[i]} <strong>${pesos(suma(lugares[i], i))}</strong></h3><ul>${lugares[i].map(p => `<li><span>${esc(p.n)} <small>${cant(p)}</small></span><span>${pesos(p.p[i] * est.lista[p.n])}</span></li>`).join('')}</ul></div>`).join('')
      + (sin.length && !est.ejemplo ? `<p class="aviso">Sin precio para comparar en esta región: ${sin.map(esc).join(', ')}.</p>` : '');
  }
  function titular() {
    const v = prod.filter(p => p.g < 2 && p.p[1]), menos = v.filter(p => p.p[1] < p.p[0]), d = Math.round((1 - mediana(v.map(p => p.p[1] / p.p[0]))) * 100);
    const carne = prod.filter(p => p.g === 3), cm = carne.filter(p => p.p[2] && p.p[2] < p.p[0]).length;
    $('fe-titular').innerHTML = `En ${esc(laRegion(est.region))}, <strong>${menos.length} de ${v.length}</strong> frutas y verduras cuestan menos en la feria. ${d >= 3 ? `La diferencia típica es de <strong>${d}%</strong>.` : d <= -3 ? `Lo típico es que la feria sea ${-d}% más cara.` : 'Lo típico es que cuesten casi lo mismo.'}`
      + (carne.length ? ` En carne de vacuno, la carnicería gana en ${cm} de ${carne.length} cortes.` : '');
  }
  function cambios() {
    const l = prod.filter(p => p.c !== null && p.g < 2).sort((a, b) => a.c - b.c), bajan = l.filter(p => p.c <= -5).slice(0, 5), suben = l.filter(p => p.c >= 5).reverse().slice(0, 5);
    const caja = (t, ps) => ps.length ? `<div><h3>${t}</h3><ul>${ps.map(p => `<li><span>${esc(p.n)}</span><span>${p.c > 0 ? '+' : '−'}${Math.abs(p.c)}% <small>${pesos(p.p[1])} ${medida(p.u)}</small></span></li>`).join('')}</ul></div>` : '';
    $('fe-cambios').hidden = !(bajan.length || suben.length);
    $('fe-cambios-caja').innerHTML = caja('Bajó', bajan) + caja('Subió', suben);
  }

  C.paginaFeria = () => {
    C.fijarPais('cl');
    C.paginaTexto('../');
    fetch(BASE + 'feria.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!dat.regiones.some(r => r[0] === est.region)) est.region = dat.regiones[0][0];
      $('fe-region').innerHTML = dat.regiones.map(r => `<option${r[0] === est.region ? ' selected' : ''}>${esc(r[0])}</option>`).join('');
      const f = (s, o) => new Date(s + 'T12:00:00').toLocaleDateString('es-CL', o), [a, b] = d.semana, vieja = Date.now() - new Date(b + 'T12:00:00') > 21 * 864e5;
      $('fe-fecha').textContent = `Precios de la semana del ${f(a, a.slice(0, 7) === b.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' })} al ${f(b, { day: 'numeric', month: 'long', year: 'numeric' })}${vieja ? '. ODEPA todavía no publica otros más nuevos' : ''}`;
      $('fe-panel').hidden = false;
      elegirRegion();
    }).catch(() => { $('fe-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });

    $('fe-region').addEventListener('change', e => { est.region = e.target.value; guardar(); elegirRegion(); });
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { grupo, mas, menos } = b.dataset, n = mas || menos;
      if (grupo) { est.grupo = +grupo; document.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
      else if (n) {
        const k = Math.min(99, (est.lista[n] || 0) + (mas ? 1 : -1)), clave = mas ? 'mas' : 'menos';
        if (k > 0) est.lista[n] = k; else delete est.lista[n];
        est.ejemplo = false; lista(); total();
        const igual = [...document.querySelectorAll(`[data-${clave}]`)].find(x => x.dataset[clave] === n); // el foco sigue en el mismo botón
        if (igual) (igual.disabled ? igual.parentNode.querySelector('[data-mas]') : igual).focus();
      } else if (b.id === 'fe-vaciar') { est.lista = {}; est.ejemplo = false; lista(); total(); }
      else if (b.id === 'fe-tipica') { est.lista = { ...TIPICA }; est.ejemplo = true; lista(); total(); }
      else return;
      guardar();
    });
  };
})();
