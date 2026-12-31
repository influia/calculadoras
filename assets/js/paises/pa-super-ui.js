/* Página pa/super.html: qué supermercado cobra menos por tu lista en la ciudad de Panamá y San Miguelito.
   Los datos los arma herramientas/acodeco-pa.py (Acodeco, cada quincena) y quedan en la rama "datos-pa". */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:super-pa';
  const BASE = window.PANAMA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-pa/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bal = n => 'B/. ' + n.toLocaleString('es-PA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const GRUPOS = ['Carnes y embutidos', 'Frutas y verduras', 'Arroz, pan y granos', 'Leche, queso y huevos', 'Despensa'];
  /* La compra con la que se abre la página */
  const TIPICA = { 'Arroz de primera': 4, 'Pollo entero': 2, 'Carne molida de primera': 1, 'Huevos medianos': 1, 'Leche fresca': 3, 'Pan de molde': 2, 'Aceite vegetal': 1, 'Azúcar morena': 1, 'Café molido': 1, 'Tuna en agua': 4, 'Espagueti': 2, 'Lentejas': 1, 'Papa nacional': 1, 'Cebolla amarilla': 1, 'Tomate nacional': 1, 'Guineos': 1, 'Plátano verde': 4, 'Pasta de tomate': 2 };
  let dat, prod, est = { sector: '', chicos: false, grupo: 2, lista: { ...TIPICA } }, todos = false;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const media = l => l.reduce((a, b) => a + b, 0) / l.length;
  const medida = u => u === 'kilo' ? 'el kilo' : u === 'unidad' ? 'cada uno' : u === 'docena' ? 'la docena' : u;
  const visibles = () => dat.tiendas.map((t, i) => i).filter(i => (est.chicos || !dat.tiendas[i][3]) && (!est.sector || dat.tiendas[i][2] === est.sector));

  function lista() {
    const v = visibles();
    $('fe-lista').innerHTML = prod.filter(p => p.g === est.grupo).map(p => {
      const k = est.lista[p.n] || 0, l = v.map(i => p.p[i]).filter(Boolean), min = Math.min(...l), max = Math.max(...l);
      return `<li><span class="ga-n">${esc(p.n)} <small>${esc(medida(p.u))}</small></span><span class="ch-cant"><button type="button" class="sec" data-menos="${esc(p.n)}" aria-label="Quitar ${esc(p.n)}"${k ? '' : ' disabled'}>−</button><b>${k}</b><button type="button" class="sec" data-mas="${esc(p.n)}" aria-label="Agregar ${esc(p.n)}">+</button></span>
        <span class="fe-precios">${l.length ? `<span class="gana">Desde <b>${bal(min)}</b> en ${esc(dat.tiendas[v.find(i => p.p[i] === min)][0])}</span>${max > min ? `<span>hasta <b>${bal(max)}</b></span>` : ''}` : '<span>Sin precio en este sector</span>'}</span></li>`;
    }).join('');
  }
  function total() {
    const l = prod.filter(p => est.lista[p.n]), v = visibles();
    $('fe-cuenta').textContent = l.length ? `(${l.length === 1 ? '1 producto' : `${l.length} productos`})` : '';
    $('fe-atajo').hidden = !l.length;
    if (!l.length) { $('fe-total').innerHTML = '<p>Agrega productos con el botón + y aquí verás dónde sale menos.</p>'; return; }
    /* Lo que una tienda no tiene se cuenta al promedio, para que no parezca más barata por vender menos cosas */
    const filas = v.map(i => { let t = 0, sin = []; l.forEach(p => { if (!p.p[i]) sin.push(p.n); t += (p.p[i] || p.m) * est.lista[p.n]; }); return { i, t, sin }; });
    const ok = filas.filter(f => f.sin.length <= l.length * 0.3).sort((a, b) => a.t - b.t || a.sin.length - b.sin.length), fuera = filas.length - ok.length;
    if (!ok.length) { $('fe-atajo').hidden = true; $('fe-total').innerHTML = '<p>En este sector ninguna tienda tiene precio para la mayor parte de tu lista. Elige otro sector o cambia la lista.</p>'; return; }
    const a = ok[0], z = ok[ok.length - 1], T = i => dat.tiendas[i], m = media(ok.map(f => f.t));
    $('fe-atajo').innerHTML = `Lo más barato: <strong>${esc(T(a.i)[0])}</strong>, ${bal(a.t)}. <span>Ver todos</span>`;
    const ver = todos ? ok : ok.slice(0, 8);
    $('fe-total').innerHTML = `<p class="principal-l">Donde menos cuesta tu lista</p><p class="principal">${bal(a.t)}</p><p><strong>${esc(T(a.i)[0])}</strong>, en ${esc(T(a.i)[2])}.${ok.length > 1 ? ` Es ${bal(m - a.t)} menos que el promedio y ${bal(z.t - a.t)} menos que en la más cara, ${esc(T(z.i)[0])}.` : ''}</p>
      <ol class="ga-lista">${ver.map(f => `<li${f === a ? ' class="primero"' : ''}><span class="ga-n">${esc(T(f.i)[0])}</span><strong>${bal(f.t)}</strong><small>${esc(T(f.i)[2])}${f.sin.length ? ` · sin precio de ${esc(f.sin.length > 3 ? `${f.sin.length} productos` : f.sin.join(', ').toLowerCase())}, contado al promedio` : ''}</small></li>`).join('')}</ol>
      ${ok.length > 8 && !todos ? `<button type="button" class="sec" id="su-todos">Ver las ${ok.length} tiendas</button>` : ''}
      ${fuera ? `<p class="aviso">${fuera === 1 ? 'Una tienda quedó afuera' : `${fuera} tiendas quedaron afuera`} porque le${fuera === 1 ? '' : 's'} falta el precio de más del 30% de tu lista.</p>` : ''}`;
  }
  /* Cadenas: cada producto contra el promedio de todos los supermercados. Solo entran los productos que tienen todas */
  function cadenas() {
    const s = dat.tiendas.map((t, i) => i).filter(i => !dat.tiendas[i][3]), nom = [...new Set(s.map(i => dat.tiendas[i][1]))].filter(Boolean);
    const de = (p, c) => s.filter(i => dat.tiendas[i][1] === c).map(i => p.p[i]).filter(Boolean);
    const com = prod.filter(p => nom.every(c => de(p, c).length));
    const l = nom.map(c => ({ c, k: s.filter(i => dat.tiendas[i][1] === c).length, x: media(com.map(p => media(de(p, c)) / media(nom.map(o => media(de(p, o)))))) - 1 })).sort((a, b) => a.x - b.x);
    $('su-cadenas').innerHTML = `<p>Comparamos los ${com.length} productos que tienen precio en todas. <strong>${esc(l[0].c)}</strong> es la más barata en promedio y <strong>${esc(l[l.length - 1].c)}</strong>, la más cara. No quiere decir que gane en todo, y la marca puede ser distinta en cada tienda: mira tu lista.</p>
      <div class="tabla-ancha"><table><thead><tr><th scope="col">Cadena</th><th scope="col">Contra el promedio</th><th scope="col">Locales revisados</th></tr></thead><tbody>${l.map(f => `<tr><th scope="row">${esc(f.c)}</th><td>${Math.abs(f.x) < .005 ? 'igual' : `${Math.round(Math.abs(f.x) * 100)}% ${f.x < 0 ? 'menos' : 'más'}`}</td><td>${f.k}</td></tr>`).join('')}</tbody></table></div>`;
    const dif = prod.map(p => { const v = s.map(i => p.p[i]).filter(Boolean); return { p, min: Math.min(...v), max: Math.max(...v), k: v.length }; }).filter(x => x.k >= 15).sort((a, b) => b.max / b.min - a.max / a.min).slice(0, 8);
    $('su-dif').innerHTML = `<ul>${dif.map(x => `<li><span>${esc(x.p.n)} <small>${esc(medida(x.p.u))}</small></span><span>${bal(x.min)} a ${bal(x.max)}</span></li>`).join('')}</ul>`;
  }
  const pintar = () => { lista(); total(); };

  C.paginaSuperPa = () => {
    C.fijarPais('pa');
    C.paginaTexto('../');
    fetch(BASE + 'super.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      const s = d.tiendas.map((t, i) => i).filter(i => !d.tiendas[i][3]);
      prod = d.productos.map(p => { const v = s.map(i => p[3][i]).filter(Boolean), w = v.length ? v : p[3].filter(Boolean); return { n: p[0], u: p[1], g: p[2], p: p[3], m: w.length ? media(w) : 0 }; }).filter(p => p.m);
      const sec = [...new Set(d.tiendas.map(t => t[2]))].sort((a, b) => a.localeCompare(b, 'es'));
      if (est.sector && !sec.includes(est.sector)) est.sector = '';
      $('su-sector').innerHTML = `<option value="">Toda la ciudad</option>${sec.map(x => `<option${x === est.sector ? ' selected' : ''}>${esc(x)}</option>`).join('')}`;
      $('su-chicos').checked = est.chicos;
      $('fe-grupos').innerHTML = GRUPOS.map((g, i) => `<button type="button" class="sec" data-grupo="${i}" aria-pressed="${i === est.grupo}">${g}</button>`).join('');
      const [q, mes, anio] = d.quincena, meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], vieja = Date.now() - new Date(anio, meses.indexOf(mes), q * 15) > 75 * 864e5;
      $('fe-fecha').textContent = `Precios de la ${q === 1 ? 'primera' : 'segunda'} quincena de ${mes} de ${anio}, en ${s.length} supermercados y ${d.tiendas.length - s.length} mercaditos${vieja ? '. Acodeco todavía no publica otros más nuevos' : ''}`;
      $('fe-panel').hidden = false;
      pintar(); cadenas();
    }).catch(() => { $('fe-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });

    $('su-sector').addEventListener('change', e => { est.sector = e.target.value; todos = false; guardar(); pintar(); });
    $('su-chicos').addEventListener('change', e => { est.chicos = e.target.checked; todos = false; guardar(); pintar(); });
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { grupo, mas, menos } = b.dataset, n = mas || menos;
      if (grupo) { est.grupo = +grupo; document.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
      else if (n) {
        const k = Math.min(99, (est.lista[n] || 0) + (mas ? 1 : -1)), clave = mas ? 'mas' : 'menos';
        if (k > 0) est.lista[n] = k; else delete est.lista[n];
        pintar();
        const igual = [...document.querySelectorAll(`[data-${clave}]`)].find(x => x.dataset[clave] === n); // el foco sigue en el mismo botón
        if (igual) (igual.disabled ? igual.parentNode.querySelector('[data-mas]') : igual).focus();
      } else if (b.id === 'fe-vaciar') { est.lista = {}; pintar(); }
      else if (b.id === 'fe-tipica') { est.lista = { ...TIPICA }; pintar(); }
      else if (b.id === 'su-todos') { todos = true; total(); }
      else return;
      guardar();
    });
  };
})();
