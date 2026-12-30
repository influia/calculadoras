/* Página br/juros-dos-bancos.html: que banco cobra menos juros em cada tipo de empréstimo.
   Los datos los arma herramientas/juros-br.py y quedan en la rama "datos-br". */
(function () {
  'use strict';
  const C = window.Calc, BASE = window.BRASIL_DADOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-br/', CLAVE = 'calc:juros-br';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = (n, d = 2) => 'R$\u00a0' + n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const anual = m => (Math.pow(1 + m / 100, 12) - 1) * 100;
  /* k: parcelas por padrão; sem k, é uma dívida que se conta por mês. livre: taxas abaixo da Selic também valem */
  const TIPOS = {
    pessoal: { t: 'Empréstimo pessoal', em: 'no empréstimo pessoal', v: 5000, k: 24 },
    inss: { t: 'Consignado do INSS', em: 'no consignado do INSS', v: 10000, k: 84 },
    privado: { t: 'Consignado CLT (setor privado)', em: 'no consignado CLT', v: 10000, k: 36 },
    publico: { t: 'Consignado de servidor público', em: 'no consignado de servidor público', v: 20000, k: 84 },
    veiculo: { t: 'Financiamento de carro ou moto', em: 'no financiamento de veículo', v: 50000, k: 48, livre: true },
    imovel: { t: 'Imóvel, com taxa regulada (SFH)', em: 'no financiamento de imóvel pelo SFH', v: 300000, k: 360, livre: true, tr: true },
    imovelmercado: { t: 'Imóvel, com taxa de mercado', em: 'no financiamento de imóvel a taxa de mercado', v: 600000, k: 360, livre: true, tr: true },
    parcelado: { t: 'Fatura do cartão parcelada', em: 'para parcelar a fatura do cartão', v: 3000, k: 12 },
    rotativo: { t: 'Rotativo do cartão', em: 'no rotativo do cartão', v: 1000 },
    cheque: { t: 'Cheque especial', em: 'no cheque especial', v: 1000 }
  };
  let dat, est = { tipo: 'pessoal', banco: '', por: {} }, todos = false;
  const T = () => TIPOS[est.tipo], valor = () => (est.por[est.tipo] || {}).v ?? T().v, parcelas = () => (est.por[est.tipo] || {}).k ?? T().k;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const parcela = (v, i, k) => i ? v * i / (1 - Math.pow(1 + i, -k)) : v / k;
  const juros = taxa => T().k ? parcela(valor(), taxa / 100, parcelas()) * parcelas() - valor() : valor() * taxa / 100;
  const piso = () => (Math.pow(1 + C.paises.br.datos.selic / 100, 1 / 12) - 1) * 100;

  function pintar() {
    const caja = $('ju-resultado'), v = valor(), k = parcelas(), t = T(), cru = dat.tipos[est.tipo];
    if (!(v > 0) || (t.k && !(k >= 1))) { caja.innerHTML = '<p>Escreva o valor e o número de parcelas.</p>'; return; }
    const l = t.livre ? cru : cru.filter(b => b[1] >= piso()), fora = cru.length - l.length;
    const a = l.find(b => !b[2]) || l[0], fabrica = l[0][2] ? l[0] : null, caro = l[l.length - 1], seu = l.find(b => b[0] === est.banco), meio = l[l.length >> 1];
    let h = `<p class="principal-l">Quem cobra menos ${t.em}: <strong>${esc(a[0])}</strong>. ${t.k ? 'Parcela de' : 'Um mês de dívida custa'}</p><p class="principal">${reais(t.k ? parcela(v, a[1] / 100, k) : juros(a[1]))}</p>
      <p>A taxa é de ${pct(a[1])} ao mês (${pct(anual(a[1]))} ao ano)${t.tr ? ', mais a TR' : ''}. ${t.k ? `No fim você paga <strong>${reais(juros(a[1]))}</strong> só de juros.` : ''} No banco do meio da lista seriam ${reais(juros(meio[1]))}, e no mais caro, ${reais(juros(caro[1]))}.</p>`;
    if (fabrica) h += `<p>${esc(fabrica[0])} cobra ainda menos, ${pct(fabrica[1])} ao mês, mas em geral só financia carros da própria marca.</p>`;
    if (est.banco) {
      const dif = seu && juros(seu[1]) - juros(a[1]);
      h += `<p class="diferencia">${!seu ? `${esc(est.banco)} não aparece com taxa recente para este tipo de empréstimo.` : dif <= 0 ? `Seu banco, ${esc(est.banco)}, está entre os que menos cobram.` : `No ${esc(est.banco)} você pagaria ${reais(juros(seu[1]))} de juros: <strong>${reais(dif)} a mais</strong>.`}</p>`;
    }
    const ver = todos ? l : l.slice(0, 10); if (!todos && seu && !ver.includes(seu)) ver.push(seu);
    const max = Math.max(...ver.map(b => b[1]));
    h += `<ol class="ga-lista ri-lista">${ver.map(b => `<li class="${b === a ? 'primero' : ''}${b === seu ? ' tuyo' : ''}"><span class="ga-n">${esc(b[0])}${b === seu ? ' <small>Seu banco</small>' : ''}</span><strong>${pct(b[1])}</strong><span class="ch-b"><i style="width:${Math.max(1, b[1] / max * 100).toFixed(1)}%"></i></span><small>${t.k ? `Parcela de ${reais(parcela(v, b[1] / 100, k))} · juros de ${reais(juros(b[1]))}` : `${reais(juros(b[1]))} por mês`}${b[2] ? ' · banco da marca' : ''}</small></li>`).join('')}</ol>`;
    if (l.length > 10 && !todos) h += `<button type="button" class="sec" data-todos>Ver os ${l.length}</button>`;
    h += `<p class="aviso">Taxas ao mês. A conta não inclui IOF, tarifas nem seguros.${fora ? ` ${fora === 1 ? 'Deixamos de fora um banco' : `Deixamos de fora ${fora} bancos`} com taxa menor que a Selic, porque quase sempre são poucas operações muito específicas.` : ''}</p>`;
    caja.innerHTML = h;
  }
  function tabela() {
    const f = Object.entries(TIPOS).map(([k, t]) => { const l = dat.tipos[k].filter(b => !b[2] && (t.livre || b[1] >= piso())); return `<tr><th scope="row">${t.t}</th><td>${esc(l[0][0])}</td><td><strong>${pct(l[0][1])}</strong></td><td>${pct(l[l.length >> 1][1])}</td><td>${pct(l[l.length - 1][1])}</td></tr>`; });
    $('ju-tabela').innerHTML = `<div class="tabla-ancha"><table><thead><tr><th scope="col">Tipo</th><th scope="col">Quem cobra menos</th><th scope="col">Taxa ao mês</th><th scope="col">A do meio</th><th scope="col">A mais alta</th></tr></thead><tbody>${f.join('')}</tbody></table></div>`;
  }
  const num = n => n ? n.toLocaleString('pt-BR') : '';
  function campos() {
    $('ju-valor').value = num(valor()); $('ju-k').value = parcelas() || ''; $('ju-k').closest('.campo').hidden = !T().k;
    const n = dat.tipos[est.tipo].map(b => b[0]); if (est.banco && !n.includes(est.banco)) n.push(est.banco);
    $('ju-banco').innerHTML = '<option value="">Não comparar</option>' + n.sort((a, b) => a.localeCompare(b, 'pt')).map(x => `<option${x === est.banco ? ' selected' : ''}>${esc(x)}</option>`).join('');
  }
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString('pt-BR', o);

  C.paginaJurosBR = () => {
    C.fijarPais('br');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    if (!TIPOS[est.tipo]) est.tipo = 'pessoal';
    fetch(BASE + 'juros.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      $('ju-data').textContent = `Taxas cobradas de ${dia(d.semana[0], { day: 'numeric', month: 'long' })} a ${dia(d.semana[1])}`;
      $('ju-tipo').innerHTML = Object.entries(TIPOS).map(([k, t]) => `<option value="${k}"${k === est.tipo ? ' selected' : ''}>${t.t}</option>`).join('');
      $('ju-painel').hidden = $('ju-todos').hidden = false;
      campos(); pintar(); tabela();
    }).catch(() => { $('ju-data').textContent = 'Não conseguimos trazer as taxas. Tente de novo em alguns minutos.'; });
    const muda = () => { todos = false; guardar(); pintar(); };
    $('ju-tipo').addEventListener('change', e => { est.tipo = e.target.value; campos(); muda(); });
    $('ju-valor').addEventListener('input', e => { const n = +e.target.value.replace(/\D/g, ''); est.por[est.tipo] = { v: n, k: parcelas() }; e.target.value = num(n); muda(); });
    $('ju-k').addEventListener('input', e => { const n = Math.min(480, Math.round(+e.target.value || 0)); est.por[est.tipo] = { v: valor(), k: n }; muda(); });
    $('ju-banco').addEventListener('change', e => { est.banco = e.target.value; muda(); });
    $('ju-resultado').addEventListener('click', e => { if (e.target.closest('[data-todos]')) { todos = true; pintar(); } });
  };
})();
