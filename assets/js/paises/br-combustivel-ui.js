/* Página br/combustivel.html: os postos mais baratos da cidade e se compensa etanol ou gasolina.
   Los datos los arma herramientas/combustivel-br.py y quedan en la rama "datos-br". */
(function () {
  'use strict';
  const C = window.Calc, BASE = window.BRASIL_DADOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-br/', CLAVE = 'calc:combustivel-br';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = n => 'R$\u00a0' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pedir = n => fetch(BASE + n).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });
  const TIPOS = ['Gasolina comum', 'Etanol', 'Gasolina aditivada', 'Diesel S10', 'Diesel S500', 'GNV', 'Botijão de gás (13 kg)'], CURTO = ['Gasolina', 'Etanol', 'Aditivada', 'Diesel S10', 'Diesel S500', 'GNV', 'Botijão'], GAS = 6, GNV = 5;
  const frase = t => ['da gasolina comum', 'do etanol', 'da gasolina aditivada', 'do diesel S10', 'do diesel S500', 'do GNV', 'do botijão de 13 kg'][t];
  const UF = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
  let dat, postos = [], todos = false, pedido = 0, est = { cidade: '', tipo: 0, litros: 40, kmg: 12, kme: 8.4 };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const cidade = () => dat.cidades.find(c => c[2] === est.cidade);
  const dia = (f, o = { day: 'numeric', month: 'long' }) => new Date(f + 'T12:00:00').toLocaleDateString('pt-BR', o);
  const coleta = n => { const d = new Date(dat.fechas[1] + 'T12:00:00'); d.setDate(d.getDate() - n); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'numeric' }); };

  function carregar() {
    if (!est.cidade) return;
    const n = ++pedido; $('co-resultado').innerHTML = '<p class="aviso">Buscando os postos…</p>'; $('co-flex').hidden = true;
    pedir(`p/${est.cidade}.json`).then(l => { if (n === pedido) { postos = l; pintar(); } }).catch(() => { if (n === pedido) $('co-resultado').innerHTML = '<p>Não conseguimos trazer os preços. Tente de novo em alguns minutos.</p>'; });
  }
  function pintar() {
    const caja = $('co-resultado'), c = cidade(), t = est.tipo;
    $('co-litros').closest('.campo').hidden = t === GAS;
    document.querySelectorAll('.co-km').forEach(x => { x.hidden = t > 2; });
    if (!c) { caja.innerHTML = '<p>Escreva sua cidade e veja aqui onde custa menos.</p>'; $('co-flex').hidden = true; return; }
    flex();
    const l = postos.filter(p => p[4][t]).sort((a, b) => a[4][t] - b[4][t] || a[5][t] - b[5][t]), que = t === GAS ? 'revendas' : 'postos';
    if (!l.length) { caja.innerHTML = `<p>A ANP não coletou o preço ${frase(t)} em ${esc(c[0])} nas últimas semanas.</p>`; return; }
    const a = l[0], caro = l[l.length - 1], medio = l.reduce((s, p) => s + p[4][t], 0) / l.length, igual = l.filter(p => p[4][t] === a[4][t]).length, q = t === GAS ? 1 : est.litros;
    const onde = p => `${p[2]}${p[3] ? `, ${p[3]}` : ''}`, mapa = p => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p[0]}, ${p[2]}, ${c[0]} - ${c[1]}`)}`;
    const uni = t === GAS ? '' : t === GNV ? ' por m³' : ' por litro', cheio = t === GAS ? 'O botijão' : `Abastecer ${est.litros.toLocaleString('pt-BR')} ${t === GNV ? 'm³' : 'litros'}`, ver = todos ? l.slice(0, 100) : l.slice(0, 10);
    caja.innerHTML = `<p class="principal-l">O preço mais baixo ${frase(t)} em ${esc(c[0])}</p><p class="principal">${reais(a[4][t])}<small>${uni}</small></p>
      <p><strong>${esc(a[0])}</strong> (${esc(a[1])}), ${esc(onde(a))}. Preço coletado em ${coleta(a[5][t])}. <a href="${mapa(a)}" target="_blank" rel="noopener">Ver no mapa</a>${igual > 1 ? `<br><span class="aviso">${igual === 2 ? 'Outro tem' : `Outros ${igual - 1} têm`} o mesmo preço.</span>` : ''}</p>
      <p>${cheio} custa <strong>${reais(q * a[4][t])}</strong>${caro[4][t] > a[4][t] ? `: ${reais(q * (medio - a[4][t]))} a menos que na média da cidade e ${reais(q * (caro[4][t] - a[4][t]))} a menos que no mais caro` : ''}.</p>
      <ol class="ga-lista">${ver.map(p => `<li${p === a ? ' class="primero"' : ''}><span class="ga-n">${esc(p[0])}</span><strong>${reais(p[4][t])}</strong><small>${esc(p[1])} · ${esc(onde(p))}<br>Coletado em ${coleta(p[5][t])}${p[4].map((x, i) => i !== t && x ? ` · ${CURTO[i]} ${reais(x)}` : '').join('')}</small><a href="${mapa(p)}" target="_blank" rel="noopener" aria-label="Ver ${esc(p[0])} no mapa">Mapa</a></li>`).join('')}</ol>
      ${l.length > 10 && !todos ? `<button type="button" class="sec" data-todos>${l.length > 100 ? 'Ver os 100 mais baratos' : `Ver ${que === 'postos' ? 'os' : 'as'} ${l.length}`}</button>` : ''}
      <p class="aviso">A ANP visitou ${l.length} ${l.length === 1 ? que.slice(0, -1) : que} com ${t === GAS ? 'botijão' : 'esse combustível'} em ${esc(c[0])}. É uma amostra: pode haver outros, e o preço pode ter mudado depois da coleta.</p>`;
  }
  /* Etanol ou gasolina: compara o custo por quilômetro com o melhor preço de cada um */
  function flex() {
    const caja = $('co-flex'), min = i => Math.min(...postos.map(p => p[4][i] || Infinity)), g = min(0), e = min(1);
    caja.hidden = est.tipo > 2 || !isFinite(g) || !isFinite(e); if (caja.hidden) return;
    const cg = g / est.kmg * 100, ce = e / est.kme * 100, et = ce < cg, limite = est.kme / est.kmg, d = Math.abs(cg - ce);
    caja.innerHTML = `<h2>${d < 0.5 ? 'Dá quase no mesmo' : `Hoje compensa ${et ? 'o etanol' : 'a gasolina'}`}</h2><p>Com os preços mais baixos de ${esc(cidade()[0])}, rodar 100 km custa <strong>${reais(ce)}</strong> com etanol e <strong>${reais(cg)}</strong> com gasolina${d < 0.5 ? '' : `: ${reais(d)} de diferença`}. O etanol custa ${Math.round(e / g * 100)}% da gasolina e, no seu carro, compensa até ${Math.round(limite * 100)}%.</p>`;
  }
  function buscar() {
    const q = normal($('co-cidade').value.trim()), caja = $('co-achados');
    if (q.length < 2) { caja.innerHTML = ''; return; }
    const l = []; dat.cidades.forEach((c, i) => { const n = normal(c[0]), d = n.startsWith(q) ? 0 : n.includes(' ' + q) ? 1 : 2; if (d < 2) l.push([d, i]); });
    l.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    caja.innerHTML = l.slice(0, 8).map(([, i]) => `<li><button type="button" class="sec ga-op" data-cidade="${i}"><span>${esc(dat.cidades[i][0])}</span><small>${UF[dat.cidades[i][1]]}</small></button></li>`).join('') || '<li class="aviso">A ANP não pesquisa essa cidade. Tente a maior que estiver perto.</li>';
  }
  function estados() {
    const t = est.tipo, l = dat.estados.filter(e => e[1][t]).map(e => [UF[e[0]], ...e[1][t]]).sort((a, b) => a[1] - b[1]), n = dat.pais[t];
    $('co-estados').innerHTML = `<p>O preço médio ${frase(t)} no Brasil é <strong>${reais(n[0])}</strong>. O estado mais barato é <strong>${l[0][0]}</strong> (${reais(l[0][1])}) e o mais caro, <strong>${l[l.length - 1][0]}</strong> (${reais(l[l.length - 1][1])}).</p>
      <div class="tabla-ancha"><table><thead><tr><th scope="col">Estado</th><th scope="col">Média</th><th scope="col">Mais barato</th><th scope="col">Mais caro</th></tr></thead><tbody>${l.map(e => `<tr><th scope="row">${e[0]}</th><td>${reais(e[1])}</td><td>${reais(e[2])}</td><td>${reais(e[3])}</td></tr>`).join('')}</tbody></table></div>`;
  }

  C.paginaCombustivelBR = () => {
    C.fijarPais('br');
    C.paginaTexto('../');
    pedir('combustivel.json').then(d => {
      dat = d;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!cidade()) est.cidade = '';
      $('co-tipo').innerHTML = TIPOS.map((t, i) => `<option value="${i}"${i === est.tipo ? ' selected' : ''}>${t}</option>`).join('');
      $('co-litros').value = est.litros; $('co-kmg').value = est.kmg; $('co-kme').value = est.kme; if (est.cidade) $('co-cidade').value = cidade()[0];
      $('co-data').textContent = `${d.postos.toLocaleString('pt-BR')} postos e revendas de ${d.cidades.length} cidades, com preços até ${dia(d.fechas[1], { day: 'numeric', month: 'long', year: 'numeric' })}`;
      $('co-painel').hidden = $('co-pais').hidden = false;
      pintar(); estados(); carregar();
    }).catch(() => { $('co-data').textContent = 'Não conseguimos trazer os preços. Tente de novo em alguns minutos.'; });
    const muda = () => { todos = false; guardar(); pintar(); };
    $('co-cidade').addEventListener('input', buscar);
    $('co-cidade').addEventListener('focus', e => e.target.select());
    $('co-tipo').addEventListener('change', e => { est.tipo = +e.target.value; muda(); estados(); });
    [['co-litros', 'litros', 1, 1000], ['co-kmg', 'kmg', 1, 100], ['co-kme', 'kme', 1, 100]].forEach(([id, k, min, max]) => $(id).addEventListener('input', e => { const v = parseFloat(e.target.value); if (v >= min && v <= max) { est[k] = v; muda(); } }));
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.cidade) { const c = dat.cidades[b.dataset.cidade]; est.cidade = c[2]; postos = []; $('co-cidade').value = c[0]; $('co-achados').innerHTML = ''; todos = false; guardar(); carregar(); }
      else if ('todos' in b.dataset) { todos = true; pintar(); }
    });
  };
})();
