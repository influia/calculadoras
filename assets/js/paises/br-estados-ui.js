/* Páginas dos estados do Brasil: o mapa geral (br/estados.html), a página de cada estado
   (br/<estado>/index.html) e a seção do mapa na página inicial do Brasil. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.br;
  const pct = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
  const url = (id, raiz) => raiz + 'br/' + id + '/index.html';
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'pt'));
  const NACIONAIS = ['br/icms', 'br/comparar-ipva', 'br/custos-compra-imovel'];
  const maxDe = f => f[f.length - 1][1];

  /* Camadas para pintar o mapa. valor(p) devolve null quando não há dado confirmado */
  const CAMADAS = [
    { id: 'ipva', nombre: 'IPVA do carro', valor: p => Z.carro(p), cortes: [1.9, 2.4, 2.9, 3.4], explica: 'Alíquota do IPVA 2027 de um carro de R$ 60 mil, na categoria de menor potência do estado, sem descontos.' },
    { id: 'heranca', nombre: 'Imposto de herança', valor: p => p.itcmd ? maxDe(p.itcmd.h) : null, cortes: [4, 5, 6, 7], explica: 'Alíquota máxima do ITCMD sobre heranças. Em vários estados só vale para os valores mais altos.' },
    { id: 'icms', nombre: 'ICMS', valor: p => p.icms, cortes: [17, 18, 19.5, 20.5], explica: 'Alíquota geral de ICMS dentro do estado, sem os adicionais do fundo de pobreza.' },
    { id: 'remessa', nombre: 'Compras do exterior', valor: p => p.remessa, cortes: [17, 18, 19], explica: 'ICMS cobrado nas compras internacionais pela internet.' }
  ].map(c => Object.assign({ texto: p => pct(c.valor(p)), sinDato: 'Sem dado confirmado' }, c));

  function tarjetas(p, raiz) {
    return p.calcs.concat(NACIONAIS).map(k => {
      const d = C.defs[k], c = C.CATEGORIAS[d.cat];
      return `<a class="tarjeta" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
    }).join('');
  }
  function datos(p) {
    const d = [['Capital', p.capital], ['IPVA do carro', Z.faixaTxt(p.ipva.tipos[0][2])], ['Herança, até', p.itcmd ? pct(maxDe(p.itcmd.h)) : 'a confirmar'], ['ICMS geral', pct(p.icms)], ['ICMS em compras do exterior', pct(p.remessa)]];
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }

  C.paginaEstados = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regioes = Object.entries(Z.REGIONES);
    C.fijarPais('br');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="${raiz}br/index.html">Início</a> › Estados</div>
        <h1>Impostos por estado</h1>
        <p>IPVA, imposto de herança e ICMS mudam conforme o estado. Toque no seu no mapa e calcule com as regras dele.</p></section>
      <div class="pintar" role="group" aria-label="Pintar o mapa por">
        <span>Pintar o mapa por:</span>
        <button type="button" data-capa="" aria-pressed="true">Regiões</button>
        ${CAMADAS.map(c => `<button type="button" data-capa="${c.id}" aria-pressed="false">${c.nombre}</button>`).join('')}
      </div>
      <div class="dos">
        <div class="mapa-caja">
          <button type="button" class="sec volver" id="volver" hidden>Ver o país inteiro</button>
          <div id="mapa"></div>
          <div class="leyenda-mapa" id="leyenda"></div>
        </div>
        <div class="panel" id="panel" aria-live="polite"></div>
      </div>
      <div id="tabla-capa"></div>
      ${guia}
    </main>` + C.pie('impuestos');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null, capa = null;
    const mapa = MP.crear($('mapa'), { pais: 'br', alElegir: id => elegir(id, true) });
    function panel() {
      const sel = `<label class="elegir-prov" for="sel-prov">Estado<select id="sel-prov"><option value="">Escolha um estado</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>`;
      const p = Z.por[actual];
      $('panel').innerHTML = sel + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'br')}<div><h2>${p.nombre}</h2><p>Região ${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso"><a href="${url(p.id, raiz)}">Ver a página ${p.de}</a></p></div>`
        : `<div class="regiones">${regioes.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('estado', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function pintar(id) {
      capa = CAMADAS.find(x => x.id === id) || null;
      mapa.capa(capa);
      document.querySelectorAll('[data-capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.capa === (id || '')));
      if (!capa) {
        $('leyenda').innerHTML = regioes.map(([, r]) => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join('');
        $('tabla-capa').innerHTML = '';
        return;
      }
      const t = capa.cortes.map(pct), faixas = [`Até ${t[0]}`, ...t.slice(1).map((x, i) => `Mais de ${t[i]} até ${x}`), `Mais de ${t[t.length - 1]}`];
      $('leyenda').innerHTML = faixas.map((r, i) => `<span><i style="background:${mapa.RAMPA[i]}"></i>${r}</span>`).join('') + `<p>${capa.explica}</p>`;
      const filas = alfabetica.map(p => ({ p, v: capa.valor(p) })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), max = Math.max(...filas.map(x => x.v || 0));
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, estado por estado</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="${url(p.id, raiz)}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'A confirmar' : pct(v)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) elegir(b.dataset.ir); });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) elegir(deHash()); });
    pintar(''); elegir(deHash());
  };

  C.paginaEstado = function () {
    const raiz = '../../', p = Z.por[document.body.dataset.estado], fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '';
    C.guardar('estado', p.id);
    C.fijarPais('br');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab prov-cab"><div>
        <div class="migas"><a href="${raiz}br/index.html">Início</a> › <a href="${raiz}br/estados.html">Estados</a> › ${p.nombre}</div>
        <h1>Impostos ${p.de}</h1>
        <p>O que muda ${p.em}: IPVA, imposto sobre herança e doação e ICMS, com as alíquotas em vigor e a fonte de cada valor.</p>
        ${datos(p)}</div>
        <div id="mapa-prov"></div></section>
      <div class="tarjetas">${tarjetas(p, raiz)}</div>
      ${guia}
    </main>` + C.pie('impuestos');
    C.conectarPais();
    MP.crear(document.getElementById('mapa-prov'), { pais: 'br', enlace: id => url(id, raiz) }).elegir(p.id, true);
  };

  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.br = {
    html: raiz => {
      const seu = Z.por[C.leer('estado', '')];
      return `<section class="seccion mapa-portada" id="estados"><div class="envoltura dos">
        <div><h2>O Brasil, estado por estado</h2>
          <p>Escolha o seu no mapa para calcular o IPVA, o imposto de herança e o ICMS com as regras dele.</p>
          ${seu ? `<p>O último que você viu: <a href="${url(seu.id, raiz)}">${seu.nombre}</a></p>` : ''}
          <div class="chips">${alfabetica.map(p => `<a href="${url(p.id, raiz)}">${p.nombre}</a>`).join('')}</div>
          <p style="margin-top:18px"><a class="boton" href="${raiz}br/estados.html">Abrir o mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'br', enlace: id => url(id, raiz) }); }
  };
})();
