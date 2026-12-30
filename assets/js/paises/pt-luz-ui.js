/* Página pt/luz-hora-a-hora.html: preço da luz no mercado, hora a hora, com a tarifa de acesso e os impostos.
   Os dados são feitos por herramientas/pt-precos.py e ficam no ramo "datos-pt". */
(function () {
  'use strict';
  const C = window.Calc, BASE = window.PT_DADOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-pt/';
  const $ = id => document.getElementById(id);
  /* Tarifa de acesso às redes, energia, até 20,7 kVA, €/kWh sem impostos (ERSE). CADA JANEIRO: somar o ano. Se faltar, a página usa o último e avisa */
  const ACESSO = { 2026: null, 2027: { simples: 0.0457, fora: 0.0609, vazio: 0.0150 } };
  const IEC = 0.001, IVA = 1.23;
  const APARELHOS = { roupa: [0.8, 2], loica: [1, 2], secar: [2, 2], forno: [1.5, 1], termo: [3, 2], carro: [22, 6] };

  const n = (x, d) => x.toLocaleString('pt-PT', { minimumFractionDigits: d, maximumFractionDigits: d });
  const kwh = x => n(x, 3) + '\u00a0€', eur = x => n(x, 2) + '\u00a0€', hh = h => String(h % 24).padStart(2, '0') + ':00';
  const tramo = (h, k = 1) => `das ${hh(h)} às ${hh(h + k)}`;
  const agoraPT = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { dia: `${p.year}-${p.month}-${p.day}`, hora: +p.hour }; };
  const somar = (dia, k) => { const d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
  const longo = dia => new Date(dia + 'T12:00:00Z').toLocaleDateString('pt-PT', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const curto = dia => new Date(dia + 'T12:00:00Z').toLocaleDateString('pt-PT', { timeZone: 'UTC', day: 'numeric', month: 'short' });
  const NIVEL = { barata: 'barata', media: 'intermédia', cara: 'cara' };

  const ultimo = Object.keys(ACESSO).filter(a => ACESSO[a]).sort().pop();
  const tarifas = dia => ACESSO[dia.slice(0, 4)] || ACESSO[ultimo];
  /* Ciclo diário da tarifa bi-horária: vazio das 22 às 8 */
  const acesso = (dia, h, tipo) => { const t = tarifas(dia); return tipo === 'simples' ? t.simples : h >= 22 || h < 8 ? t.vazio : t.fora; };
  /* Horas de um dia com o preço final e o nível: as 8 mais baratas e as 8 mais caras */
  function armar(dia, filas, tipo) {
    const l = filas.map(([h, m, u], i) => { const a = acesso(dia, h, tipo); return { dia, h, i, u, m, a, t: (m + a + IEC) * IVA }; });
    l.slice().sort((a, b) => a.t - b.t).forEach((x, k) => { x.nivel = k < 8 ? 'barata' : k >= l.length - 8 ? 'cara' : 'media'; });
    return l;
  }
  C.luzPT = { armar, acesso, ACESSO };

  let cru = {}, dias = {}, agora, visto, eleita = null, tipo = 'simples';

  function montar() { dias = {}; [agora.dia, somar(agora.dia, 1)].forEach(d => { if (cru[d] && cru[d].length > 20) dias[d] = armar(d, cru[d], tipo); }); }
  function pintarDia() {
    const l = dias[visto], hoje = visto === agora.dia, max = Math.max(...l.map(x => x.t)), atual = hoje ? l.find(x => x.h === agora.hora) : null;
    const sel = eleita != null && l[eleita] ? l[eleita] : atual || l.reduce((a, b) => b.t < a.t ? b : a), ordem = l.slice().sort((a, b) => a.t - b.t), min = ordem[0], cara = ordem[ordem.length - 1], q = hoje ? 'Hoje' : 'Amanhã';
    $('lz-grafico').innerHTML = `<div class="lz-barras" role="group" aria-label="Preço de cada hora">${l.map((x, i) => `<button type="button" class="lz-${x.nivel}${x === sel ? ' on' : ''}${x === atual ? ' ahora' : ''}" data-i="${i}" aria-pressed="${x === sel}" aria-label="${tramo(x.h)}: ${kwh(x.t)} por kWh, hora ${NIVEL[x.nivel]}"><i style="height:calc((100% - 22px) * ${Math.max(0.03, x.t / max).toFixed(3)})"></i><span>${x.h % 3 ? '' : x.h}</span></button>`).join('')}</div>
      <p class="leyenda lz-leyenda"><span class="lz-barata">As 8 mais baratas</span><span class="lz-media">Intermédias</span><span class="lz-cara">As 8 mais caras</span></p>${l[l.length - 1].h < 23 ? '<p class="aviso">O preço das 23:00 sai com os do dia seguinte, ao início da tarde.</p>' : ''}`;
    $('lz-detalhe').innerHTML = `<p class="principal-l">${sel === atual ? 'Agora' : q}, ${tramo(sel.h)}</p><p class="principal">${kwh(sel.t)} <small>por kWh</small></p><p><span class="lz-chip lz-${sel.nivel}">Hora ${NIVEL[sel.nivel]}</span></p>
      <ul class="filas"><li><span>Preço no mercado</span><span>${kwh(sel.m)}</span></li><li><span>Acesso às redes${tipo === 'bi' ? sel.a === tarifas(visto).vazio ? ' (vazio)' : ' (fora de vazio)' : ''}</span><span>${kwh(sel.a)}</span></li><li><span>Imposto especial e IVA</span><span>${kwh(sel.t - sel.m - sel.a)}</span></li></ul>`;
    $('lz-resumo').innerHTML = `<div><dt>A hora mais barata</dt><dd>${tramo(min.h)}<small>${kwh(min.t)}</small></dd></div><div><dt>A mais cara</dt><dd>${tramo(cara.h)}<small>${kwh(cara.t)}</small></dd></div><div><dt>Média do dia</dt><dd>${kwh(l.reduce((s, x) => s + x.t, 0) / l.length)}</dd></div>`;
    $('lz-tabela').innerHTML = `<table><thead><tr><th scope="col">Hora</th><th scope="col">Mercado</th><th scope="col">Preço por kWh</th></tr></thead><tbody>${l.map(x => `<tr><th scope="row">${hh(x.h)} às ${hh(x.h + 1)}</th><td>${kwh(x.m)}</td><td>${kwh(x.t)}</td></tr>`).join('')}</tbody></table>`;
    document.querySelectorAll('[data-dia]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dia === visto)));
  }

  /* Melhor intervalo de horas seguidas, de agora em diante */
  function planear() {
    const k = Math.max(0, parseFloat($('lz-kwh').value.replace(',', '.')) || 0), d = +$('lz-horas').value, caixa = $('lz-plano');
    const f = [...(dias[agora.dia] || []).filter(x => x.h >= agora.hora), ...(dias[somar(agora.dia, 1)] || [])];
    if (!k) { caixa.innerHTML = '<p>Escreva o consumo para ver o resultado.</p>'; return; }
    if (f.length < d) { caixa.innerHTML = '<p>Restam poucas horas com preço publicado. Os preços de amanhã saem ao início da tarde.</p>'; return; }
    const op = []; for (let i = 0; i + d <= f.length; i++) op.push({ x: f[i], c: f.slice(i, i + d).reduce((s, y) => s + y.t, 0) / d * k });
    const m = op.reduce((a, b) => b.c < a.c ? b : a), p = op.reduce((a, b) => b.c > a.c ? b : a), ja = op[0], q = m.x.dia === agora.dia ? 'Hoje' : 'Amanhã', poupa = Math.max(...op.filter(o => o.x.dia === m.x.dia).map(o => o.c)) - m.c;
    caixa.innerHTML = `<p class="principal-l">O melhor momento que resta</p><p class="principal">${m === ja ? 'Agora' : `${q} às ${hh(m.x.h)}`}</p>
      <ul class="filas"><li><span>Custa-lhe</span><span>${eur(m.c)}</span></li><li><span>Se ligar agora</span><span>${eur(ja.c)}</span></li><li><span>No pior momento</span><span>${eur(p.c)}</span></li></ul>
      <p class="aviso">${poupa < 0.05 ? 'A diferença é de cêntimos: ligue quando lhe der jeito.' : `Com uma diferença como a de ${q.toLowerCase()}, escolher bem todos os dias poupa cerca de ${eur(poupa * 30)} por mês.`}</p>`;
  }

  function evolucao() {
    const l = Object.keys(cru).sort().filter(d => d <= agora.dia && cru[d].length > 20).slice(-30).map(d => [d, cru[d].reduce((s, x) => s + x[1], 0) / cru[d].length]);
    if (l.length < 7) return;
    const max = Math.max(...l.map(x => x[1]), 0.01), W = 600, a = W / l.length, media = l.reduce((s, x) => s + x[1], 0) / l.length, h = l[l.length - 1], dif = (h[1] / media - 1) * 100;
    $('lz-evolucao').hidden = false;
    $('lz-evolucao-caixa').innerHTML = `<p>${h[0] === agora.dia ? 'Hoje' : 'A ' + curto(h[0])} a luz custa no mercado <strong>${kwh(h[1])}</strong> por kWh em média, sem redes nem impostos. ${Math.abs(dif) < 3 ? 'Está em linha com' : `É ${n(Math.abs(dif), 0)}\u00a0% ${dif > 0 ? 'mais' : 'menos'} do que`} a média dos últimos ${l.length} dias.</p>
      <div class="lienzo"><svg viewBox="0 0 ${W} 150" role="img" aria-label="Preço médio de cada dia, de ${curto(l[0][0])} a ${curto(h[0])}">${l.map(([d, v], i) => { const al = Math.max(2, Math.max(0, v) / max * 130); return `<rect x="${(i * a + 2).toFixed(1)}" y="${(148 - al).toFixed(1)}" width="${(a - 4).toFixed(1)}" height="${al.toFixed(1)}" rx="3" fill="${i === l.length - 1 ? '#f7e463' : '#4fc1c6'}"><title>${curto(d)}: ${kwh(v)}</title></rect>`; }).join('')}</svg></div>
      <p class="leyenda lz-fechas"><span>${curto(l[0][0])}</span><span>${curto(h[0])}</span></p>`;
  }

  C.paginaLuzPT = () => {
    C.fijarPais('pt'); C.paginaTexto('../');
    agora = agoraPT();
    $('lz-aparelho').addEventListener('change', e => { const x = APARELHOS[e.target.value]; if (x) { $('lz-kwh').value = n(x[0], 1); $('lz-horas').value = x[1]; } planear(); });
    ['lz-kwh', 'lz-horas'].forEach(i => $(i).addEventListener('input', planear));
    fetch(BASE + 'luz.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
      cru = j.dias; montar();
      const amanha = somar(agora.dia, 1);
      if (!dias[agora.dia]) { $('lz-data').textContent = 'Ainda não temos os preços de hoje. Experimente daqui a pouco.'; evolucao(); return; }
      visto = agora.dia;
      $('lz-data').textContent = `Preços de ${longo(agora.dia)}${dias[amanha] ? ' e de amanhã' : '. Os de amanhã saem ao início da tarde'}`;
      $('lz-dias').innerHTML = [[agora.dia, 'Hoje'], [amanha, 'Amanhã']].filter(([d]) => dias[d]).map(([d, t]) => `<button type="button" data-dia="${d}">${t}</button>`).join('');
      $('lz-painel').hidden = false;
      $('lz-velho').hidden = agora.dia.slice(0, 4) === ultimo; $('lz-ano').textContent = ultimo;
      pintarDia(); planear(); evolucao();
    }).catch(() => { $('lz-data').textContent = 'Não conseguimos ir buscar os preços. Experimente daqui a uns minutos.'; });
    $('lz-tipo').addEventListener('change', e => { tipo = e.target.value; if (!visto) return; montar(); pintarDia(); planear(); });
    $('lz-dias').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { visto = b.dataset.dia; eleita = null; pintarDia(); } });
    $('lz-grafico').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { eleita = +b.dataset.i; pintarDia(); const f = document.querySelector(`[data-i="${eleita}"]`); if (f) f.focus(); } });
  };
})();
