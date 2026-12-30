/* Página gt/mercado.html: cuánto cuesta una compra en el mercado de cada departamento.
   Los datos los arma herramientas/precios-gt.py (MAGA, boletín mensual al detallista) y quedan en la rama "datos-gt". Usa los estilos de la feria de Chile. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:mercado-gt';
  const BASE = window.GUATEMALA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-gt/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = n => 'Q' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const GRUPOS = { granos: 'Granos', verduras: 'Verduras', frutas: 'Frutas', carnes: 'Carnes y huevos', abarrotes: 'Aceite, azúcar y miel' };
  /* La compra con la que se abre la página: [producto, cantidad] */
  const TIPICA = { 'maiz-blanco': 10, frijol: 4, arroz: 3, huevo: 2, pollo: 5, res: 2, tomate: 4, cebolla: 2, papa: 4, guisquil: 1, platano: 1, limon: 1, aceite: 1, azucar: 3 };
  let dat, est = { depto: 'Guatemala', grupo: 'granos', lista: { ...TIPICA } };

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const yo = () => dat.deptos.indexOf(est.depto);
  const mes = (s, k = 0) => { const [a, m] = s.split('-').map(Number); return new Date(a, m - 1 - k, 15).toLocaleDateString('es-GT', { month: 'long', year: 'numeric' }); };
  const cada = u => /^\d/.test(u) ? `${u}` : u === 'unidad' ? 'cada uno' : /^(libra|botella|bolsa)/.test(u) ? 'la ' + u : 'el ' + u;
  const mediana = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const precios = p => p.p.map(x => x[0]).filter(Boolean);
  const pct = x => Math.abs(Math.round(x * 100)) + '%';

  function lista() {
    const i = yo();
    $('fe-lista').innerHTML = dat.productos.filter(p => p.g === est.grupo).map(p => {
      const k = est.lista[p.id] || 0, x = p.p[i][0], l = precios(p);
      return `<li><span class="ga-n">${esc(p.n)} <small>${cada(p.u)}</small></span><span class="ch-cant"><button type="button" class="sec" data-menos="${p.id}" aria-label="Quitar ${esc(p.n)}"${k ? '' : ' disabled'}>−</button><b>${k}</b><button type="button" class="sec" data-mas="${p.id}" aria-label="Agregar ${esc(p.n)}">+</button></span>
        <span class="fe-precios">${x ? `<span class="gana">Aquí <b>${q(x)}</b></span>` : '<span>Sin precio aquí</span>'}<span>En el país, de <b>${q(Math.min(...l))}</b> a <b>${q(Math.max(...l))}</b></span></span></li>`;
    }).join('');
  }
  function total() {
    const i = yo(), l = dat.productos.filter(p => est.lista[p.id]), suma = (d, t = 0, ps = l) => ps.reduce((s, p) => s + p.p[d][t] * est.lista[p.id], 0), aca = l.filter(p => p.p[i][0]), mio = suma(i, 0, aca);
    $('fe-cuenta').textContent = l.length ? `(${l.length === 1 ? '1 producto' : `${l.length} productos`})` : '';
    $('fe-atajo').hidden = !l.length; $('fe-deptos').hidden = !l.length;
    if (!l.length) { $('fe-total').innerHTML = '<p>Agrega productos con el botón + y aquí verás cuánto cuesta tu compra.</p>'; return; }
    /* Se comparan los departamentos que tienen precio de todo lo que está en la lista */
    const orden = dat.deptos.map((d, j) => [d, l.every(p => p.p[j][0]) ? suma(j) : 0, j]).filter(x => x[1]).sort((a, b) => a[1] - b[1]), puesto = orden.findIndex(x => x[2] === i), faltan = l.filter(p => !p.p[i][0]);
    const contra = (t, cuando) => { const ps = aca.filter(p => p.p[i][t]), a = suma(i, 0, ps), b = suma(i, t, ps), d = a - b; return ps.length < aca.length * .7 ? '' : `<li><span>${cuando}</span><strong>${Math.abs(d / b) < .005 ? 'Igual' : `${d > 0 ? '+' : '−'}${q(Math.abs(d))} (${d > 0 ? '+' : '−'}${pct(d / b)})`}</strong></li>`; };
    $('fe-atajo').innerHTML = `Tu compra: <strong>${q(mio)}</strong> en ${esc(est.depto)}. <span>Ver el detalle</span>`;
    $('fe-total').innerHTML = `<p class="principal-l">En ${esc(est.depto)}${dat.mercados[i] ? ` (${esc(dat.mercados[i])})` : ''}</p><p class="principal">${q(mio)}</p>`
      + (faltan.length ? `<p class="aviso">Sin contar ${faltan.map(p => esc(p.n.toLowerCase())).join(', ')}: no hay precio aquí.</p>` : '')
      + (puesto >= 0 && orden.length > 1 ? `<p>${puesto === 0 ? 'Es el departamento donde esta compra cuesta menos' : puesto === orden.length - 1 ? 'Es el departamento donde esta compra cuesta más' : `De ${orden.length} departamentos, hay ${puesto} donde cuesta menos`}. ${puesto ? `En ${esc(orden[0][0])} saldría ${q(mio - orden[0][1])} menos.` : `En ${esc(orden[orden.length - 1][0])} saldría ${q(orden[orden.length - 1][1] - mio)} más.`}</p>` : '')
      + `<ul class="filas">${contra(1, `Contra ${mes(dat.mes, 1)}`)}${contra(2, `Contra ${mes(dat.mes, 12)}`)}</ul>`
      + `<div class="fe-lugar"><ul>${aca.map(p => `<li><span>${esc(p.n)} <small>${est.lista[p.id]} × ${esc(p.u)}</small></span><span>${q(p.p[i][0] * est.lista[p.id])}</span></li>`).join('')}</ul></div>`;
    const max = orden.length ? orden[orden.length - 1][1] : 1;
    $('fe-ranking').innerHTML = orden.length ? `<ol class="ranking">${orden.map(([d, s, j]) => `<li${j === i ? ' class="yo"' : ''}><a href="#fe-depto" data-depto="${esc(d)}"${j === i ? ' aria-current="true"' : ''}>${esc(d)}</a><i><b style="width:${s / max * 100}%"></b></i><span>${q(s)}</span></li>`).join('')}</ol>${orden.length < dat.deptos.length ? `<p class="aviso">No están ${dat.deptos.filter(d => !orden.some(x => x[0] === d)).map(esc).join(', ')}: falta el precio de algún producto de tu lista.</p>` : ''}` : '<p>Ningún departamento tiene precio de todos los productos de tu lista.</p>';
  }
  function titular() {
    const i = yo(), con = dat.productos.filter(p => p.p[i][0]), x = con.map(p => p.p[i][0] / mediana(precios(p))), menos = x.filter(v => v < .97).length, mas = x.filter(v => v > 1.03).length;
    $('fe-titular').innerHTML = `En ${esc(est.depto)}, de ${con.length} productos, <strong>${menos}</strong> cuestan menos que en la mayoría de los departamentos y <strong>${mas}</strong> cuestan más.`;
  }
  function cambios() {
    const i = yo(), l = dat.productos.filter(p => p.p[i][0] && p.p[i][2]).map(p => ({ p, c: p.p[i][0] / p.p[i][2] - 1 })).sort((a, b) => a.c - b.c), bajan = l.filter(x => x.c <= -.08).slice(0, 6), suben = l.filter(x => x.c >= .08).reverse().slice(0, 6);
    const caja = (t, xs) => xs.length ? `<div><h3>${t}</h3><ul>${xs.map(({ p, c }) => `<li><span>${esc(p.n)}</span><span>${c > 0 ? '+' : '−'}${pct(c)} <small>${q(p.p[i][2])} → ${q(p.p[i][0])}</small></span></li>`).join('')}</ul></div>` : '';
    $('fe-cambios').hidden = !(bajan.length || suben.length);
    $('fe-cambios-t').textContent = `Lo que más cambió en un año en ${est.depto}`;
    $('fe-cambios-caja').innerHTML = caja('Bajó', bajan) + caja('Subió', suben);
  }
  const todo = () => { lista(); total(); titular(); cambios(); };

  C.paginaMercadoGt = () => {
    C.fijarPais('gt');
    C.paginaTexto('../');
    fetch(BASE + 'mercado.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!d.deptos.includes(est.depto)) est.depto = 'Guatemala';
      if (!GRUPOS[est.grupo]) est.grupo = 'granos';
      $('fe-fecha').textContent = `Precios promedio de ${mes(d.mes)}, los últimos que publicó el ministerio`;
      $('fe-depto').innerHTML = d.deptos.map(x => `<option${x === est.depto ? ' selected' : ''}>${esc(x)}</option>`).join('');
      $('fe-grupos').innerHTML = Object.entries(GRUPOS).map(([k, g]) => `<button type="button" class="sec" data-grupo="${k}" aria-pressed="${k === est.grupo}">${g}</button>`).join('');
      $('fe-panel').hidden = false;
      todo();
    }).catch(() => { $('fe-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });
    const ir = d => { est.depto = d; $('fe-depto').value = d; guardar(); todo(); };
    $('fe-depto').addEventListener('change', e => ir(e.target.value));
    document.querySelector('main').addEventListener('click', e => {
      const a = e.target.closest('[data-depto]');
      if (a) { e.preventDefault(); ir(a.dataset.depto); $('fe-ranking').querySelector('[aria-current]').focus({ preventScroll: true }); return; }
      const b = e.target.closest('button'); if (!b) return;
      const { grupo, mas, menos } = b.dataset, n = mas || menos;
      if (grupo) { est.grupo = grupo; document.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
      else if (n) {
        const k = Math.min(99, (est.lista[n] || 0) + (mas ? 1 : -1)), clave = mas ? 'mas' : 'menos';
        if (k > 0) est.lista[n] = k; else delete est.lista[n];
        lista(); total();
        const igual = document.querySelector(`[data-${clave}="${n}"]`); // el foco sigue en el mismo botón
        if (igual) (igual.disabled ? igual.parentNode.querySelector('[data-mas]') : igual).focus();
      } else if (b.id === 'fe-vaciar') { est.lista = {}; lista(); total(); }
      else if (b.id === 'fe-tipica') { est.lista = { ...TIPICA }; lista(); total(); }
      else return;
      guardar();
    });
  };
})();
