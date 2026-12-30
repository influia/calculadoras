/* Páginas de Portugal (pt/), en portugués de Portugal. Tiene portada propia, como España y Brasil: no se mezcla con los listados generales. */
'use strict';
const fs = require('fs'), path = require('path');
const BASE_PT = 'paises/pt.js', IMPOSTOS = 'paises/pt-impostos.js', DISTRITOS = 'paises/pt-distritos.js';
const ARCHIVOS = [BASE_PT, 'paises/pt-apoios.js', IMPOSTOS, 'paises/pt-negocios.js', 'paises/pt-financas.js', 'paises/pt-casa.js', DISTRITOS];
const MAPA = ['paises/pt-mapa.js', 'mapa.js', 'paises/pt-distritos-ui.js'];
const TEXTOS = '2026-12-30'; // última vez que cambiaron sobre, contacto o privacidade
/* Archivos que necesita cada calculadora: las de casa usan el IMT de pt-impostos.js */
const scriptsDe = a => a === BASE_PT ? [a] : a === 'paises/pt-casa.js' ? [BASE_PT, IMPOSTOS, a] : [BASE_PT, a];

function generar(C, { pagina, escribir, urls, BASE, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-portugal.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'pt'), secciones = C.pais('pt').secciones;
  const salir = o => { escribir(o.ruta, pagina({ pais: 'pt', raiz: '../', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const dibujo = ruta => { const s = secciones.find(x => x.url === ruta); return `<img src="../${s.dibujo}" alt="${esc(s.alt)}" width="900" height="637">`; };
  for (const d of defs) {
    const ruta = d.clave + '.html', g = GUIA.guia(d), desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, desc, titulo: d.titulo, scripts: scriptsDe(d._archivo), llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Início', 'pt/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g, true)}<section class="relacionadas" id="relacionadas"><h2>Também lhe pode servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  const Z = C.zonas.pt, pct = v => v == null ? 'por confirmar' : v.toLocaleString('pt-PT', { maximumFractionDigits: 3 }) + ' %';
  salir({ ruta: 'pt/distritos.html', scripts: [BASE_PT, IMPOSTOS, 'paises/pt-casa.js', DISTRITOS, ...MAPA], llamada: 'Calc.paginaDistritos()', cat: 'hogar', titulo: 'Portugal por distrito: mapa de rendas, IMI e IRS',
    desc: 'Toque no seu distrito e veja o preço das rendas, a taxa do IMI e a parte do IRS que devolve a câmara da capital, também nos Açores e na Madeira.',
    extraHead: migasLD([['Início', 'pt/'], ['Distritos', 'pt/distritos.html']]),
    cuerpo: `<main class="envoltura"><h1>Portugal por distrito</h1><section class="guia" id="guia"><h2>O que muda de um sítio para outro</h2>
<p>Os 308 municípios decidem todos os anos a taxa do IMI e quanto devolvem do IRS. Aqui estão os 20 principais: as 18 capitais de distrito, Ponta Delgada e o Funchal. O seu concelho pode ter valores diferentes.</p>
<div class="tabla-ancha"><table><thead><tr><th scope="col">Cidade</th><th scope="col">Renda por m²</th><th scope="col">IMI</th><th scope="col">IRS devolvido em 2027</th><th scope="col">Feriado municipal em 2027</th></tr></thead><tbody>${Z.lista.map(p => `<tr><th scope="row">${p.capital}</th><td>${C.fmt(p.renda, 'dinero', 'pt')}</td><td>${pct(p.imi)}${p.ano === 2026 ? '*' : ''}</td><td>${pct(p.irs)}</td><td>${p.feriado}</td></tr>`).join('')}</tbody></table></div>
<p class="aviso">* Taxa paga em 2026: a de 2027 ainda não a confirmámos.</p>
<p>Nos Açores há feriado regional na segunda-feira a seguir ao Pentecostes, a 17 de maio de 2027. Na Madeira são feriado também 2 de abril, 1 de julho e 26 de dezembro.</p>
<p class="fuente"><strong>Fontes:</strong> ${Object.values(Z.FUENTES).map(f => `<a href="${f.url}" target="_blank" rel="noopener">${esc(f.t)}</a>`).join(' · ')}</p></section></main>` });
  for (const s of require('./pt-seccoes.js')({ esc })) salir({ ruta: s.ruta, scripts: [BASE_PT, ...s.scripts], llamada: s.llamada, cat: 'hogar', titulo: s.titulo, desc: s.desc, extraHead: migasLD([['Início', 'pt/'], [s.nome, s.ruta]]) + faqLD(s), cuerpo: s.html.replace('{{DIBUJO}}', dibujo(s.ruta)) });
  C._paisPagina = 'pt'; C.elegirPais('pt');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'pt/index.html', scripts: [...ARCHIVOS, ...MAPA], llamada: "Calc.fijarPais('pt'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Portugal: salário, IRS, reforma e casa`,
    desc: `${defs.length} calculadoras grátis para Portugal: salário líquido, IRS, férias, desemprego, reforma, recibos verdes, crédito à habitação, IMT, IUC e mais. Com fonte e data.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Portugal', url: BASE + 'pt/', inLanguage: 'pt-PT' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion accesos"><div class="envoltura tarjetas">${secciones.map(s => `<a class="tarjeta" href="../${s.url}"><h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p></a>`).join('')}</div></section><section class="seccion"><div class="envoltura"><p><a href="distritos.html">Portugal por distrito: rendas, IMI e IRS</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'pt/perfil.html', scripts: ARCHIVOS, llamada: "Calc.fijarPais('pt'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'O meu perfil', desc: 'Monte o seu painel com as calculadoras que lhe servem e os seus próximos prazos.', cuerpo: '<main class="envoltura"><h1>O meu perfil</h1></main>' });
  for (const [a, titulo, desc] of [['sobre', 'Quem somos e como calculamos', 'O que é a Todacuenta, de onde vêm os valores das calculadoras de Portugal e o que fazemos quando um dado não se pode confirmar.'], ['contacto', 'Contacto', 'Como avisar de um erro, propor uma calculadora ou fazer uma pergunta sobre o site.'], ['privacidade', 'Política de privacidade e cookies', 'Que dados usa o site, o que fica guardado no seu navegador e que direitos tem.']])
    salir({ ruta: `pt/${a}.html`, scripts: [], llamada: "Calc.fijarPais('pt'); Calc.paginaTexto('../')", titulo, desc, cuerpo: fs.readFileSync(path.join(__dirname, `pt-${a}.html`), 'utf8').replace(/{{FECHA}}/g, new Date(TEXTOS + 'T12:00:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })) });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
