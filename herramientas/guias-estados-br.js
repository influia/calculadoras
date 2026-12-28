/* Texto fixo (em português) das páginas dos estados do Brasil. Sai dos mesmos dados das calculadoras; os exemplos
   vêm de calcular(). Cada página destaca o que é próprio do estado para não repetir 27 vezes o mesmo texto. */
'use strict';
module.exports = function (C) {
  const Z = C.zonas.br, limpo = s => String(s).replace(/<[^>]+>/g, '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 }), $f = x => C.fmt(x, 'dinero', 'br');
  const tabela = (cab, l) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${l.map(f => `<tr>${f.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const perguntas = faq => '<h2>Perguntas frequentes</h2>' + faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  const conta = (d, x) => d.calcular(Object.assign(Object.fromEntries(d.campos.map(c => [c.id, c.valor])), x));
  const lista = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'pt'));
  const e = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  const max = f => f[f.length - 1][1];
  /* Compara com os outros estados: quantos têm valor menor e quantos igual */
  function posicao(p, val, nome) {
    const v = val(p), m = lista.filter(o => val(o) != null && val(o) < v), g = lista.filter(o => o !== p && val(o) === v), M = lista.filter(o => val(o) > v);
    const iguais = g.length ? ` ${g.length > 5 ? g.slice(0, 4).map(o => o.nombre).join(', ') + ` e outros ${g.length - 4} estados` : e(g.map(o => o.nombre))} ${g.length > 1 ? 'têm' : 'tem'} a mesma alíquota.` : '';
    return !m.length ? `É ${nome} mais baixa do país.${iguais}` : !M.length ? `É ${nome} mais alta do país.${iguais}` : `Em ${m.length} ${m.length > 1 ? 'estados' : 'estado'} ela é menor e em ${M.length}, maior.${iguais}`;
  }
  const vizinhos = (p, k) => lista.filter(o => o.region === p.region && o !== p && (k !== 'itcmd' || o.itcmd));
  const escala = f => f.map(([lim, a], i) => [f.length === 1 ? 'Qualquer valor' : lim === Infinity ? `Acima de ${$f(f[i - 1][0])}` : i ? `De ${$f(f[i - 1][0])} a ${$f(lim)}` : `Até ${$f(lim)}`, a ? n(a) + '%' : 'Isento']);

  const TEMAS = {
    ipva(p, d) {
      const i = p.ipva, ex = [30000, 60000, 120000].map(v => [$f(v), $f(conta(d, { v, ano: 2020 }).principal.v)]);
      const faq = [
        [`Quais veículos são isentos ${p.em} em 2027?`, `Os fabricados até ${i.ate}. ${i.obs}`],
        i.desc ? [`Como consigo o desconto de ${n(i.desc[0])}%?`, `Pagando ${/^(até|em) /.test(i.desc[1]) ? 'tudo de uma vez ' : ''}${i.desc[1]}. Quem parcela paga o valor cheio.`] : [`Há desconto para pagar à vista ${p.em}?`, 'Não encontramos um desconto confirmado para 2027. Veja o calendário na Secretaria da Fazenda antes de pagar.'],
        [`Comprei um carro zero ${p.em}. Pago o ano inteiro?`, 'Em geral paga só a parte dos meses que faltam para o fim do ano, sobre o valor da nota fiscal.'],
        [`Moro ${p.em}, mas o carro tem placa de outro estado. E agora?`, `O imposto é devido onde você mora. Transfira o registro para ${p.nombre}: a fiscalização cruza os dados de placas e endereços.`]
      ];
      return { faq, html: `<h2>Alíquotas do IPVA ${p.de}</h2><p>O carro de menor potência paga ${esc(Z.faixaTxt(i.tipos[0][2])).replace(/ %/g, '%')} do valor de mercado. ${posicao(p, Z.carro, 'a alíquota')}</p>${tabela(['Veículo', 'Alíquota'], i.tipos.map(t => [esc(t[1]), esc(Z.faixaTxt(t[2]))]))}<h2>Exemplos</h2>${tabela([`${i.tipos[0][1]} no valor de`, i.desc ? 'IPVA com desconto' : 'IPVA'], ex)}<h2>E na mesma região?</h2><p>Um carro de R$ 60 mil, sem descontos, pagaria: ${e(vizinhos(p).map(o => `${o.nombre}, ${$f(600 * Z.carro(o))}`))}.</p>` };
    },
    itcmd(p, d) {
      const t = p.itcmd, r = limpo(conta(d, {}).explicacion[0]), um = t.h.length === 1;
      const isen = (lim, b) => lim ? `até ${$f(lim)}${b ? (t.isenBase === 'espolio' ? ', somando toda a herança' : ' por herdeiro') : ' por pessoa'}` : 'sem isenção por valor';
      const faq = [
        [`Até que valor não se paga ${t.nome} ${p.em}?`, `Herança: ${isen(t.isenH, true)}. Doação: ${isen(t.isenD)}. Mesmo isento, o imposto precisa ser declarado.`],
        ['Doar em vida sai mais barato?', max(t.d) < max(t.h) ? `${p.em[0].toUpperCase() + p.em.slice(1)}, sim, em geral: a alíquota máxima da doação é de ${n(max(t.d))}%, contra ${n(max(t.h))}% na herança. Some os custos de escritura e lembre que a doação não volta atrás.` : `A alíquota máxima é ${max(t.d) > max(t.h) ? `maior na doação (${n(max(t.d))}%) que na herança (${n(max(t.h))}%)` : `a mesma nos dois casos, ${n(max(t.h))}%`}. A vantagem de doar em vida está em evitar o inventário, não no imposto.`],
        [`O imóvel fica em outro estado. Pago ${p.em}?`, `Imóveis pagam ao estado onde estão. Dinheiro, carros e outros bens pagam onde morava o falecido ou onde mora o doador. ${p.nombre} só cobra o que lhe cabe.`],
        ['O que muda com a reforma tributária?', um ? `A Constituição agora manda que a alíquota suba conforme o valor. ${p.nombre} ainda aplica uma só, então pode haver lei nova.` : `A Constituição manda que a alíquota suba conforme o valor, e ${p.nombre} já tem faixas.`]
      ];
      return { faq, html: `<h2>Quanto se paga ${p.em}</h2><p>O ${t.nome} segue a ${esc(t.lei)}. ${posicao(p, o => o.itcmd ? max(o.itcmd.h) : null, 'a alíquota máxima de herança')}</p>${tabela([t.base === 'total' && !um ? 'Valor total' : um ? 'Herança' : 'Parte de cada herdeiro', um ? 'Alíquota' : 'Herança'], escala(t.h))}${JSON.stringify(t.h) === JSON.stringify(t.d) ? '<p>A tabela de doação é igual.</p>' : tabela([t.base === 'total' && t.d.length > 1 ? 'Valor doado' : 'Parte de cada pessoa', 'Doação'], escala(t.d))}<h2>Exemplo</h2><p>${esc(r)} ${esc(t.obs)}</p><h2>Na mesma região</h2><p>Alíquota máxima de herança: ${e(vizinhos(p, 'itcmd').map(o => `${o.nombre}, ${n(max(o.itcmd.h))}%`))}.</p>` };
    }
  };
  return {
    calculadora(d) { const t = TEMAS[d.id.split('/')[1]](d.provincia, d); return { faq: t.faq, meta: limpo(d.desc), html: `<section class="guia" id="guia">${t.html}${perguntas(t.faq)}</section>` }; },
    mapa() {
      return `<section class="guia" id="guia"><h2>O que muda de um estado para outro</h2>
        <p>O Imposto de Renda, o INSS e as regras de trabalho são iguais em todo o país. Cada estado define três impostos que pesam no bolso: o IPVA dos veículos, o imposto sobre heranças e doações (ITCMD) e o ICMS, que vai dentro do preço das compras.</p>
        ${tabela(['Estado', 'IPVA do carro', 'Herança, até', 'ICMS geral', 'Compras do exterior'], lista.map(p => [`<a href="${p.id}/index.html">${p.nombre}</a>`, esc(Z.faixaTxt(p.ipva.tipos[0][2])), p.itcmd ? n(max(p.itcmd.h)) + '%' : 'a confirmar', n(p.icms) + '%', n(p.remessa) + '%']))}
        <p>O IPVA da tabela é o do carro de menor potência. No Amapá não publicamos a calculadora de herança porque não conseguimos confirmar o valor atual da unidade fiscal do estado.</p></section>`;
    },
    estado(p) {
      const i = p.ipva, t = p.itcmd;
      return `<section class="guia" id="guia"><h2>Impostos ${p.de} em 2027</h2>
        <p><strong>IPVA.</strong> O carro de menor potência paga ${esc(Z.faixaTxt(i.tipos[0][2]))}. ${posicao(p, Z.carro, 'a alíquota')} Veículos fabricados até ${i.ate} não pagam.${i.desc ? ` Há ${n(i.desc[0])}% de desconto ${i.desc[1]}.` : ''} ${esc(i.obs)}</p>
        <p><strong>Herança e doação.</strong> ${t ? `O ${t.nome} vai até ${n(max(t.h))}% na herança e ${n(max(t.d))}% na doação. ${esc(t.obs)}` : esc(p.semItcmd)}</p>
        <p><strong>ICMS.</strong> A alíquota geral é de ${n(p.icms)}%. ${esc(p.icmsObs || '')} Nas compras internacionais pela internet o estado cobra ${n(p.remessa)}%. Um produto de R$ 100 vendido ${p.em} leva cerca de ${$f(p.icms)} de imposto estadual.</p>
        ${(x => x ? `<p><strong>Compra de imóvel em ${p.capital}.</strong> O ITBI, que é municipal, é de ${n(x[2])}%. ${esc(x[3] || '')} <a href="../custos-compra-imovel.html">Calcule os custos da compra</a>.</p>` : '')(C.paises.br.itbi.find(x => x[1] === p.uf))}
        <h2>Comparação com a região ${Z.REGIONES[p.region].nombre}</h2>
        ${tabela(['Estado', 'IPVA do carro', 'Herança, até', 'ICMS'], [p, ...vizinhos(p)].map(o => [o === p ? o.nombre : `<a href="../${o.id}/index.html">${o.nombre}</a>`, esc(Z.faixaTxt(o.ipva.tipos[0][2])), o.itcmd ? n(max(o.itcmd.h)) + '%' : 'a confirmar', n(o.icms) + '%']))}</section>`;
    }
  };
};
