/* Texto fijo de br/combustivel.html. Los precios los pone assets/js/paises/br-combustivel-ui.js en el navegador. */
'use strict';
const faq = [
  ['De onde saem os preços?', 'Da pesquisa semanal da ANP, a Agência Nacional do Petróleo. Pessoas a serviço da agência visitam os postos e anotam o preço da bomba.'],
  ['Por que meu posto não aparece?', 'Porque a pesquisa é uma amostra. A cada semana a ANP visita uma parte dos postos de cerca de 400 cidades. Mostramos todos os visitados nas últimas quatro semanas.'],
  ['Por que na bomba pode custar outro valor?', 'Porque o posto pode ter mudado o preço depois da visita. Ao lado de cada um mostramos o dia da coleta. Confira a placa antes de abastecer.'],
  ['De onde vem a regra dos 70%?', 'Um carro flex costuma rodar com um litro de etanol uns 70% do que roda com um de gasolina. Se o etanol custa menos que isso, compensa. Cada carro é diferente: coloque o consumo do seu para ter a conta certa.'],
  ['Os descontos de aplicativos estão incluídos?', 'Não. É o preço para pagamento à vista na bomba. Com o desconto de um aplicativo, um posto mais caro pode acabar custando menos.'],
  ['O preço do botijão inclui a entrega?', 'Não necessariamente. É o preço do botijão de 13 kg que a revenda informou. Pergunte quanto custa a entrega na sua casa.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito gasolina">
<section class="calc-cab ch-cab"><img src="../assets/img/br-combustivel.webp" alt="Uma calculadora com uma moeda na mão abastece em uma bomba de combustível" width="900" height="637"><div class="migas"><a href="index.html">Início</a> › Combustível</div><h1>Posto mais barato da sua cidade</h1><p>Veja onde a gasolina, o etanol, o diesel, o GNV e o botijão custam menos, e se hoje compensa etanol ou gasolina.</p><p class="sello" id="co-data" role="status">Buscando os preços…</p></section>
<div class="ch-panel" id="co-painel" hidden>
<section class="escenario" aria-label="Sua busca">
<div class="campo"><label for="co-cidade">Sua cidade</label><input id="co-cidade" type="search" placeholder="Ex.: Campinas, Recife, Goiânia" autocomplete="off"><ul class="ch-hallados" id="co-achados"></ul></div>
<div class="campo"><label for="co-tipo">Combustível</label><select id="co-tipo"></select></div>
<div class="campo"><label for="co-litros">Quanto vai abastecer (litros ou m³)</label><input id="co-litros" type="number" inputmode="decimal" min="1" max="1000"></div>
<div class="campo co-km"><label for="co-kmg">Quilômetros por litro com gasolina</label><input id="co-kmg" type="number" inputmode="decimal" min="1" max="100" step="0.1"></div>
<div class="campo co-km"><label for="co-kme">Quilômetros por litro com etanol</label><input id="co-kme" type="number" inputmode="decimal" min="1" max="100" step="0.1"><small>Servem para saber qual compensa no seu carro.</small></div>
</section>
<section class="escenario" aria-label="Postos"><div id="co-flex" class="diferencia co-flex" aria-live="polite" hidden></div><div id="co-resultado" aria-live="polite"></div></section>
</div>
<section id="co-pais" class="guia" hidden><h2>Preço por estado</h2><div id="co-estados"></div></section>
<section class="guia"><h2>Como comparamos</h2>
<p>De cada posto usamos o último preço que a ANP coletou nas últimas quatro semanas. Ordenamos do mais barato ao mais caro e tiramos os valores muito distantes do resto do estado, que quase sempre são erros de digitação.</p>
<p>Para escolher entre etanol e gasolina, dividimos o menor preço de cada um pelos quilômetros que seu carro faz por litro.</p>
<h2>Como gastar menos</h2><ul><li>Compare os postos do seu caminho: ir longe para economizar centavos não compensa.</li><li>Calibre os pneus a cada quinze dias. Pneu murcho gasta mais combustível.</li><li>Use a gasolina comum se o manual do carro não pede outra.</li><li>Desconfie de preço muito abaixo dos outros e peça a nota fiscal.</li></ul>
<h2>Perguntas frequentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>Também pode ajudar</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De onde vêm os dados:</strong> <a href="https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis" target="_blank" rel="noopener">ANP, série histórica de preços de combustíveis e de GLP</a>, dados abertos. As médias e a ordem são nossas. Não é uma página oficial do governo.</p>
</main>` });
