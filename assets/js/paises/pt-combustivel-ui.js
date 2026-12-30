/* Página pt/combustivel-mais-barato.html: o posto mais barato de uma zona, contando o desvio.
   Os dados são feitos por herramientas/pt-precos.py e ficam no ramo "datos-pt". */
(function () {
  'use strict';
  const C = window.Calc, CHAVE = 'calc:postos-pt', BASE = window.PT_DADOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-pt/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (x, d) => x.toLocaleString('pt-PT', { minimumFractionDigits: d, maximumFractionDigits: d });
  const litro = x => n(x, 3) + '\u00a0€', eur = x => n(x, 2) + '\u00a0€', km = x => n(x, x < 10 ? 1 : 0) + '\u00a0km';
  const pedir = f => fetch(BASE + 'combustivel/' + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
  const DESVIO = 1.3; // por estrada faz-se mais do que em linha reta
  /* "2026-12-29 10:30" → "29 de dez., 10:30" */
  const quando = f => { const m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d:\d\d))?/.exec(f); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' }) + (m[4] ? ', ' + m[4] : '') : ''; };

  let res, est = { zona: 'lisboa', mun: '', prod: 'g95', litros: 40, consumo: 6.5 }, lugar = null, lista = [], quantas = 10, pedido = 0;
  const cache = {};
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch (e) {} };
  function distancia(a, b, c, d) { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); }
  const buscar = z => cache[z] || (cache[z] = pedir(z + '.json').then(j => j.postos.map(([marca, dir, mun, lat, lon, data, precos]) => ({ marca, dir, mun, lat, lon, data, precos }))).catch(e => { delete cache[z]; throw e; }));
  const indice = () => res.produtos.findIndex(p => p[0] === est.prod);

  /* Com a localização pedem-se só os distritos que tocam no raio escolhido */
  function carregar() {
    const nro = ++pedido, raio = +$('gs-raio').value;
    $('gs-resultado').innerHTML = '<p class="aviso">A procurar os preços…</p>';
    const zonas = lugar ? res.distritos.filter(([, , , , c]) => distancia(lugar[0], lugar[1], Math.min(Math.max(lugar[0], c[0]), c[2]), Math.min(Math.max(lugar[1], c[1]), c[3])) <= raio).map(p => p[0]) : [est.zona];
    return Promise.all(zonas.map(buscar)).then(l => {
      if (nro !== pedido) return;
      lista = l.flat();
      if (!lugar) { const m = [...new Set(lista.map(x => x.mun))].sort((a, b) => a.localeCompare(b, 'pt')); if (!m.includes(est.mun)) est.mun = ''; $('gs-mun').innerHTML = '<option value="">Todo o distrito</option>' + m.map(x => `<option${x === est.mun ? ' selected' : ''}>${esc(x)}</option>`).join(''); }
      pintar();
    }).catch(() => { if (nro === pedido) $('gs-resultado').innerHTML = '<p>Não conseguimos ir buscar os preços. Experimente daqui a uns minutos.</p>'; });
  }

  function pintar() {
    const k = indice(), raio = +$('gs-raio').value, caixa = $('gs-resultado'), L = est.litros || 0;
    const l = lista.filter(x => x.precos[k] && (lugar || !est.mun || x.mun === est.mun)).map(x => { const p = x.precos[k], d = lugar ? distancia(lugar[0], lugar[1], x.lat, x.lon) * DESVIO : 0, viagem = 2 * d * (est.consumo || 0) / 100 * p; return { ...x, p, d, viagem, total: p * L + viagem }; }).filter(x => !lugar || x.d <= raio);
    if (!l.length) { caixa.innerHTML = `<p>Não há postos com ${esc(res.produtos[k][1])} nesta zona. Experimente ${lugar ? 'mais distância' : 'todo o distrito'} ou outro combustível.</p>`; return; }
    const media = l.reduce((s, x) => s + x.p, 0) / l.length;
    l.sort((a, b) => a.total - b.total || a.p - b.p);
    const a = l[0], poupa = media * L - a.total, rota = x => `https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lon}`;
    caixa.innerHTML = `<p class="principal-l">${lugar ? 'O que mais lhe convém, contando a viagem' : 'O mais barato'}</p><p class="principal">${esc(a.marca)}</p>
      <p class="ch-total">${litro(a.p)} <small>por litro</small></p><p>${esc(a.dir)}, ${esc(a.mun)}${lugar ? `, a cerca de ${km(a.d)}` : ''}.</p>
      ${L ? `<ul class="filas"><li><span>Abastecer ${n(L, 0)} litros</span><span>${eur(a.p * L)}</span></li>${lugar ? `<li><span>Ir e voltar</span><span>${eur(a.viagem)}</span></li>` : ''}</ul>
      <p class="diferencia">${poupa >= 0.5 ? `Poupa <strong>${eur(poupa)}</strong> face ao preço médio dos ${l.length} postos da zona (${litro(media)})${lugar ? ', já com a viagem descontada' : ''}.` : `Nesta zona quase não há diferença: o preço médio é ${litro(media)}. Não compensa desviar-se.`}</p>` : ''}
      <p><a class="boton" href="${rota(a)}" target="_blank" rel="noopener">Como chegar</a></p>
      <ol class="gs-lista">${l.slice(0, quantas).map((x, i) => `<li><div><strong>${esc(x.marca)}</strong><small>${esc(x.dir)}, ${esc(x.mun)}${lugar ? ` · ${km(x.d)}` : ''}</small>${quando(x.data) ? `<small>Preço comunicado a ${quando(x.data)}</small>` : ''}</div><div class="gs-precio"><b${i ? '' : ' class="uno"'}>${litro(x.p)}</b><a href="${rota(x)}" target="_blank" rel="noopener" aria-label="Como chegar a ${esc(x.marca)}, ${esc(x.dir)}">Ir</a></div></li>`).join('')}</ol>
      ${l.length > quantas ? `<button type="button" class="sec" id="gs-mais">Ver mais (${l.length - quantas})</button>` : ''}`;
  }

  function distritos() {
    const k = indice(), l = res.distritos.filter(p => p[3][k]).sort((a, b) => a[3][k] - b[3][k]); if (!l.length) return;
    const min = l[0][3][k], max = l[l.length - 1][3][k];
    $('gs-distritos').innerHTML = `<p>Preço médio de <strong>${esc(res.produtos[k][1])}</strong> em cada distrito. A média dos postos é ${litro(res.media[k])}. Toque num para ver os seus postos.</p>
      <ol class="gs-provincias">${l.map(p => `<li><button type="button" class="sec" data-zona="${p[0]}"><span>${esc(p[1])}</span><b>${litro(p[3][k])}</b><i style="width:${(20 + (p[3][k] - min) / (max - min || 1) * 80).toFixed(0)}%"></i></button></li>`).join('')}</ol>`;
  }
  function evolucao() {
    const h = res.historia; if (h.length < 7) return;
    const v = h.flatMap(x => [x[1], x[2]]), max = Math.max(...v), min = Math.min(...v), alto = Math.max(max - min, 0.1), t0 = Date.parse(h[0][0]), W = Date.parse(h[h.length - 1][0]) - t0 || 1, u = h[h.length - 1];
    const linha = (i, c) => `<polyline points="${h.map(x => `${(10 + (Date.parse(x[0]) - t0) / W * 580).toFixed(1)},${(75 - (x[i] - (max + min) / 2) / alto * 120).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
    const mov = i => { const d = (u[i] / h[0][i] - 1) * 100; return Math.abs(d) < 0.1 ? 'está igual' : `${d > 0 ? 'subiu' : 'desceu'} ${n(Math.abs(d), 1)}\u00a0%`; };
    $('gs-evolucao').hidden = false;
    $('gs-evolucao-caixa').innerHTML = `<p>Desde ${new Date(h[0][0] + 'T12:00:00Z').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })}, a gasolina 95 ${mov(1)} e o gasóleo ${mov(2)}.</p><div class="lienzo"><svg viewBox="0 0 600 150" role="img" aria-label="Preço médio em Portugal">${linha(1, '#f7e463')}${linha(2, '#4fc1c6')}</svg></div><p class="leyenda gs-leyenda"><span class="g">Gasolina 95: ${litro(u[1])}</span><span class="d">Gasóleo: ${litro(u[2])}</span></p>`;
  }

  const modo = () => { $('gs-onde').hidden = !!lugar; $('gs-volta').hidden = !lugar; $('gs-perto').hidden = !!lugar; };
  function localizar() {
    const m = $('gs-lugar'), b = $('gs-perto');
    if (!navigator.geolocation) { m.textContent = 'O seu navegador não permite usar a localização. Escolha o distrito.'; return; }
    m.textContent = 'A procurar a sua localização…'; b.disabled = true;
    navigator.geolocation.getCurrentPosition(p => { b.disabled = false; lugar = [p.coords.latitude, p.coords.longitude]; modo(); m.textContent = 'Usamos a sua localização só no seu navegador: não é guardada nem enviada.'; quantas = 10; carregar(); },
      () => { b.disabled = false; m.textContent = 'Não conseguimos saber onde está. Escolha o distrito.'; }, { timeout: 15000, maximumAge: 300000 });
  }

  C.paginaCombustivelPT = () => {
    C.fijarPais('pt'); C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch (e) {}
    pedir('resumo.json').then(r => {
      res = r; if (indice() < 0) est.prod = 'g95'; if (!r.distritos.some(p => p[0] === est.zona)) est.zona = 'lisboa';
      const f = new Date(r.data), velha = Date.now() - f > 2 * 864e5;
      $('gs-data').textContent = `${n(r.total, 0)} postos. Dados da DGEG recolhidos ${f.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}, às ${f.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' })}${velha ? '. Ainda não conseguimos ir buscar outros mais recentes' : ''}`;
      $('gs-prod').innerHTML = r.produtos.map(([k, t]) => `<option value="${k}"${k === est.prod ? ' selected' : ''}>${esc(t)}</option>`).join('');
      $('gs-zona').innerHTML = r.distritos.map(p => `<option value="${p[0]}"${p[0] === est.zona ? ' selected' : ''}>${esc(p[1])}</option>`).join('');
      $('gs-litros').value = est.litros; $('gs-consumo').value = String(est.consumo).replace('.', ',');
      $('gs-panel').hidden = false; $('gs-mapa').hidden = false; modo(); distritos(); evolucao();
      return carregar();
    }).catch(() => { $('gs-data').textContent = 'Não conseguimos ir buscar os preços. Experimente daqui a uns minutos.'; });
    const muda = () => { guardar(); quantas = 10; pintar(); };
    $('gs-prod').addEventListener('change', e => { est.prod = e.target.value; distritos(); muda(); });
    $('gs-zona').addEventListener('change', e => { est.zona = e.target.value; est.mun = ''; guardar(); quantas = 10; carregar(); });
    $('gs-mun').addEventListener('change', e => { est.mun = e.target.value; muda(); });
    $('gs-raio').addEventListener('change', () => { quantas = 10; carregar(); });
    [['gs-litros', 'litros', 200], ['gs-consumo', 'consumo', 60]].forEach(([i, k, teto]) => $(i).addEventListener('input', e => { est[k] = Math.min(teto, Math.max(0, parseFloat(e.target.value.replace(',', '.')) || 0)); muda(); }));
    $('gs-perto').addEventListener('click', localizar);
    $('gs-outra').addEventListener('click', () => { lugar = null; $('gs-lugar').textContent = ''; modo(); quantas = 10; carregar(); });
    $('gs-resultado').addEventListener('click', e => { if (e.target.id === 'gs-mais') { quantas += 20; pintar(); } });
    $('gs-distritos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lugar = null; $('gs-lugar').textContent = ''; est.zona = b.dataset.zona; est.mun = ''; $('gs-zona').value = est.zona; modo(); guardar(); quantas = 10; carregar(); $('gs-panel').scrollIntoView(); });
  };
})();
