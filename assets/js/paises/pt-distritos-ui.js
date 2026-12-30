/* Portugal: página do mapa (pt/distritos.html) e secção do mapa na portada.
   Não há uma página por distrito: os impostos são nacionais. Os dados são do município capital de cada distrito. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.pt;
  const n = (v, d = 2) => v.toLocaleString('pt-PT', { maximumFractionDigits: d }), eur = v => C.fmt(v, 'dinero', 'pt');
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'pt'));

  /* Camadas para pintar o mapa. valor(p) devolve null se o dado não está confirmado */
  const CAPAS = [
    { id: 'renda', nombre: 'Rendas', valor: p => p.renda, texto: p => `${eur(p.renda)} por m²`, cortes: [6, 8, 10, 14], leyenda: ['Até 6 €', 'Até 8 €', 'Até 10 €', 'Até 14 €', 'Mais de 14 €'], explica: `Renda mediana por m² dos novos contratos na capital do distrito, nos 12 meses até junho de 2026 (INE). No país: ${eur(Z.PAIS)}.` },
    { id: 'imi', nombre: 'IMI', valor: p => p.imi, texto: p => `${n(p.imi, 3)} %${p.ano === 2026 ? ' (paga em 2026)' : ''}`, cortes: [0.3, 0.325, 0.35, 0.37], leyenda: ['0,30 %', 'Até 0,325 %', 'Até 0,35 %', 'Até 0,37 %', 'Mais de 0,37 %'], explica: 'Taxa do IMI para casas no município capital. Onde ainda não confirmámos a que se paga em 2027, está a que se pagou em 2026.' },
    { id: 'irs', nombre: 'IRS devolvido', valor: p => p.irs, texto: p => `${n(p.irs)} %`, cortes: [0, 1, 2, 4], leyenda: ['Nada', 'Até 1 %', 'Até 2 %', 'Até 4 %', 'Mais de 4 %'], explica: 'Parte do IRS de 2026 que o município capital devolve aos residentes em 2027. O máximo é 5 %. Viana do Castelo não comunicou a decisão.' }
  ].map(c => Object.assign({ sinDato: 'Dado por confirmar' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Renda mediana', `${eur(p.renda)} por m²`], ['Casa de 80 m²', `${eur(p.renda * 80)} por mês`], ['IMI', `${n(p.imi, 3)} % (${p.ano === 2027 ? 'paga-se em 2027' : 'pago em 2026'})`], ['IRS que devolve em 2027', p.irs == null ? 'por confirmar' : p.irs ? `${n(p.irs)} %` : 'nada'], ['Feriado municipal em 2027', p.feriado]];
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* O distrito escolhido passa para a calculadora com sessionStorage */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaDistritos = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('pt');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Início</a> › Distritos</div>
        <h1>Portugal por distrito</h1>
        <p>O IRS e a Segurança Social são iguais em todo o continente. O que muda é o preço das rendas, o IMI e a parte do IRS que a câmara devolve. Toque no seu distrito e veja os dados da capital.</p></section>
      <div class="pintar" role="group" aria-label="Pintar o mapa por">
        <span>Pintar o mapa por:</span>
        <button type="button" data-capa="" aria-pressed="true">Regiões</button>
        ${CAPAS.map(c => `<button type="button" data-capa="${c.id}" aria-pressed="false">${c.nombre}</button>`).join('')}
      </div>
      <div class="dos">
        <div class="mapa-caja">
          <button type="button" class="sec volver" id="volver" hidden>Ver todo o país</button>
          <div id="mapa"></div>
          <div class="leyenda-mapa" id="leyenda"></div>
        </div>
        <div class="panel" id="panel" aria-live="polite"></div>
      </div>
      <div id="tabla-capa"></div>
      ${guia}
    </main>` + C.pie('hogar');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null, capa = null;
    const mapa = MP.crear($('mapa'), { pais: 'pt', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Distrito<select id="sel-prov"><option value="">Escolha um distrito</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'pt')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">São dados do município capital: os outros concelhos podem ser diferentes. O resto está nas <a href="index.html#todas">calculadoras de Portugal</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('distrito-pt', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function pintar(id) {
      capa = CAPAS.find(x => x.id === id) || null;
      mapa.capa(capa);
      document.querySelectorAll('[data-capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.capa === (id || '')));
      $('tabla-capa').innerHTML = '';
      if (!capa) { $('leyenda').innerHTML = regiones.map(([, r]) => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join(''); return; }
      $('leyenda').innerHTML = capa.leyenda.map((r, i) => r ? `<span><i style="background:${mapa.RAMPA[i]}"></i>${r}</span>` : '').join('') + `<p>${capa.explica}</p>`;
      if (capa.sinTabla) return;
      const filas = alfabetica.map(p => ({ p, v: capa.valor(p) })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), max = Math.max(...filas.map(x => x.v || 0));
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por distrito</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Por confirmar' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => {
      const b = e.target.closest('[data-ir]'); if (b) return elegir(b.dataset.ir);
      const a = e.target.closest('[data-calcular]');
      if (a && C.defs[a.dataset.calcular].campos.some(c => c.id === 'dist')) try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: a.dataset.calcular, valores: { dist: actual } })); } catch (x) {}
    });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) { elegir(deHash()); $('mapa').scrollIntoView({ block: 'center' }); } });
    pintar(''); elegir(deHash());
  };

  const enlace = raiz => id => raiz + 'pt/distritos.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.pt = {
    html: raiz => {
      const suyo = Z.por[C.leer('distrito-pt', '')];
      return `<section class="seccion mapa-portada" id="distritos"><div class="envoltura dos">
        <div><h2>O seu distrito no mapa</h2>
          <p>Veja o preço das rendas, a taxa do IMI e quanto do seu IRS a câmara devolve, na capital de cada distrito e nas ilhas.</p>
          ${suyo ? `<p>O último que viu: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}pt/distritos.html">Abrir o mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'pt', enlace: enlace(raiz) }); }
  };
})();
