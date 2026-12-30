/* Página sv/que-banco-cobra-menos.html: la tasa más alta que publica cada banco para préstamos y tarjetas.
   Los datos los arma herramientas/tasas-sv.py (Superintendencia del Sistema Financiero) y quedan en la rama "datos-sv". */
(function () {
  'use strict';
  const C = window.Calc, BASE = window.SALVADOR_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-sv/', CLAVE = 'calc:cobra-sv';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = (n, d = 2) => '$' + n.toLocaleString('es-SV', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const pct = n => n.toLocaleString('es-SV', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  /* k: cuotas de ejemplo. La tarjeta no tiene cuotas: se cuenta el costo de un mes */
  const TIPOS = {
    con: { t: 'Préstamo personal', em: 'en un préstamo personal', v: 2000, k: 24 },
    viv: { t: 'Préstamo para comprar casa', em: 'en un préstamo para casa', v: 60000, k: 240 },
    mic: { t: 'Microcrédito para tu negocio', em: 'en un microcrédito', v: 1500, k: 12 },
    tar: { t: 'Deuda de tarjeta de crédito', em: 'en la tarjeta', v: 500, l: 1000 }
  };
  let dat, est = { tipo: 'con', banco: '', por: {} }, todos = false;
  const T = () => TIPOS[est.tipo], de = k => (est.por[est.tipo] || {})[k] ?? T()[k];
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  /* La tasa efectiva de la ley salvadoreña junta interés, comisiones y recargos por año, sin capitalizar: por mes es la doceava parte */
  const mes = tasa => tasa / 1200;
  const cuota = (v, tasa, k) => v * mes(tasa) / (1 - Math.pow(1 + mes(tasa), -k));
  const costo = tasa => T().k ? cuota(de('v'), tasa, de('k')) * de('k') - de('v') : de('v') * mes(tasa);
  /* [banco, tasa, si la baja el máximo legal] */
  function lista(tipo, v, k, limite) {
    const tope = (dat.topes[tipo] || [])[0] < v ? dat.topes[tipo][1] : Infinity;
    const l = tipo === 'tar'
      ? dat.tarjetas.map(b => { const x = b.l.filter(y => y[0] <= limite), c = x.filter(y => y[0] >= limite / 2); return x.length && [b.n, Math.max(...(c.length ? c : x.slice(-1)).map(y => y[1]))]; }) // la más cara entre las tarjetas que se dan desde la mitad de tu límite hasta tu límite
      : dat.prestamos.map(b => { const x = b[tipo], t = x && (tipo !== 'viv' && k <= 12 ? x[0] : x[1]); return t && [b.n, Math.min(t, tope), t > tope]; });
    return l.filter(Boolean).sort((a, b) => a[1] - b[1]);
  }
  const juntar = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0];

  function pintar() {
    const caja = $('co-resultado'), t = T(), v = de('v'), k = de('k');
    if (!(v > 0) || (t.k && !(k >= 1))) { caja.innerHTML = '<p>Escribe el monto y las cuotas.</p>'; return; }
    const l = lista(est.tipo, v, k, de('l'));
    if (!l.length) { caja.innerHTML = '<p>Ningún banco publica una tasa para esos datos.</p>'; return; }
    const a = l[0], iguales = l.filter(b => b[1] === a[1]), caro = l[l.length - 1], tuyo = l.find(b => b[0] === est.banco);
    const quien = iguales.length > 3 ? `${esc(a[0])} y otros ${iguales.length - 1}` : juntar(iguales.map(b => esc(b[0])));
    let h = `<p class="principal-l">Quien menos puede cobrarte ${t.em}: <strong>${quien}</strong>. ${t.k ? 'Cuota de hasta' : 'Un mes de deuda te cuesta hasta'}</p><p class="principal">${plata(t.k ? cuota(v, a[1], k) : costo(a[1]))}</p>
      <p>Su tasa más alta es de ${pct(a[1])} por año, con comisiones y recargos.${t.k ? ` Al final pagarías hasta <strong>${plata(costo(a[1]))}</strong> además de lo que te prestan.` : ''}${caro[1] > a[1] ? ` En el más caro, hasta ${plata(costo(caro[1]))}${t.k ? '' : ' por mes'}.` : ''}</p>`;
    if (est.banco) {
      const dif = tuyo && costo(tuyo[1]) - costo(a[1]);
      h += `<p class="diferencia">${!tuyo ? `${esc(est.banco)} no publica una tasa para esto.` : dif <= 0 ? `Tu banco, ${esc(est.banco)}, está entre los que menos cobran.` : `En ${esc(est.banco)} podrían ser hasta ${plata(costo(tuyo[1]))}: <strong>${plata(dif)} más${t.k ? '' : ' por mes'}</strong>.`}</p>`;
    }
    const topados = l.filter(b => b[2]).length;
    if (topados) h += `<p class="aviso">Por la ley contra la usura, un préstamo ${est.tipo === 'viv' ? 'para tu casa' : 'personal'} de más de ${plata(dat.topes[est.tipo][0])} no puede pasar de ${pct(dat.topes[est.tipo][1])}. ${topados === 1 ? 'A un banco le' : `A ${topados} bancos les`} pusimos ese máximo.</p>`;
    const ver = todos ? l : l.slice(0, 10); if (!todos && tuyo && !ver.includes(tuyo)) ver.push(tuyo);
    const max = ver.reduce((m, b) => Math.max(m, b[1]), 0);
    h += `<ol class="ga-lista ri-lista">${ver.map(b => `<li class="${b[1] === a[1] ? 'primero' : ''}${b === tuyo ? ' tuyo' : ''}"><span class="ga-n">${esc(b[0])}${b === tuyo ? ' <small>Tu banco</small>' : ''}</span><strong>${pct(b[1])}</strong><span class="ch-b"><i style="width:${Math.max(1, b[1] / max * 100).toFixed(1)}%"></i></span><small>${t.k ? `Cuota de hasta ${plata(cuota(v, b[1], k))} · costo de hasta ${plata(costo(b[1]))}` : `Hasta ${plata(costo(b[1]))} por mes`}${b[2] ? ' · máximo legal' : ''}</small></li>`).join('')}</ol>`;
    if (l.length > 10 && !todos) h += `<button type="button" class="sec" data-todos>Ver los ${l.length}</button>`;
    caja.innerHTML = h + '<p class="aviso">Es lo máximo que cada uno publica. Según tu historial te pueden ofrecer menos.</p>';
  }
  function tabla() {
    const f = Object.entries(TIPOS).map(([id, t]) => { const l = lista(id, t.v, t.k, t.l); return `<tr><th scope="row">${t.t}</th><td>${esc(l[0][0])}</td><td><strong>${pct(l[0][1])}</strong></td><td>${pct(l[l.length >> 1][1])}</td><td>${pct(l[l.length - 1][1])}</td></tr>`; });
    $('co-tabla').innerHTML = `<div class="tabla-ancha"><table><thead><tr><th scope="col">Deuda</th><th scope="col">El que menos cobra</th><th scope="col">Tasa máxima</th><th scope="col">La del medio</th><th scope="col">La más alta</th></tr></thead><tbody>${f.join('')}</tbody></table></div>`;
  }
  const num = n => n ? n.toLocaleString('es-SV', { useGrouping: 'always' }) : '';
  function campos() {
    const t = T();
    $('co-v').value = num(de('v')); $('co-k').value = de('k') || ''; $('co-k').closest('.campo').hidden = !t.k; $('co-l').closest('.campo').hidden = !t.l;
    $('co-vl').textContent = t.k ? 'Cuánto necesitas' : 'Cuánto debes';
    if (t.l) $('co-l').value = de('l');
    const n = (est.tipo === 'tar' ? dat.tarjetas : dat.prestamos.filter(b => b[est.tipo])).map(b => b.n); if (est.banco && !n.includes(est.banco)) n.push(est.banco);
    $('co-banco').innerHTML = '<option value="">No comparar</option>' + n.sort((a, b) => a.localeCompare(b, 'es')).map(x => `<option${x === est.banco ? ' selected' : ''}>${esc(x)}</option>`).join('');
  }

  C.paginaCobraSV = () => {
    C.fijarPais('sv');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    if (!TIPOS[est.tipo]) est.tipo = 'con';
    fetch(BASE + 'tasas.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      const f = new Date(d.mes + '-15T12:00:00');
      $('co-fecha').textContent = `Tasas de ${f.toLocaleDateString('es-SV', { month: 'long' })} de ${f.getFullYear()}`;
      $('co-tipo').innerHTML = Object.entries(TIPOS).map(([k, t]) => `<option value="${k}"${k === est.tipo ? ' selected' : ''}>${t.t}</option>`).join('');
      $('co-l').innerHTML = [500, 1000, 1500, 2000, 3000, 5000, 10000].map(x => `<option value="${x}">${plata(x, 0)}</option>`).join('');
      $('co-panel').hidden = $('co-todos').hidden = false;
      campos(); pintar(); tabla();
    }).catch(() => { $('co-fecha').textContent = 'No pudimos traer las tasas. Intenta de nuevo en unos minutos.'; });
    const cambio = x => { if (x) est.por[est.tipo] = { ...est.por[est.tipo], ...x }; todos = false; guardar(); pintar(); };
    $('co-tipo').addEventListener('change', e => { est.tipo = e.target.value; campos(); cambio(); });
    $('co-v').addEventListener('input', e => { const n = +e.target.value.replace(/\D/g, ''); e.target.value = num(n); cambio({ v: n }); });
    $('co-k').addEventListener('input', e => cambio({ k: Math.min(480, Math.round(+e.target.value || 0)) }));
    $('co-l').addEventListener('change', e => cambio({ l: +e.target.value }));
    $('co-banco').addEventListener('change', e => { est.banco = e.target.value; cambio(); });
    $('co-resultado').addEventListener('click', e => { if (e.target.closest('[data-todos]')) { todos = true; pintar(); } });
  };
})();
