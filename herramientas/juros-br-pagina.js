/* Texto fijo de br/juros-dos-bancos.html. Las tasas las pone assets/js/paises/br-juros-ui.js en el navegador. */
'use strict';
const faq = [
  ['De onde saem as taxas?', 'Do Banco Central. Os bancos informam a ele a taxa média que cobraram em cada tipo de empréstimo, em períodos de cinco dias úteis. São as taxas de contratos de verdade, não as da propaganda.'],
  ['Meu banco vai me dar exatamente essa taxa?', 'Nem sempre. É a média de todos os clientes. A sua pode ser maior ou menor, conforme seu histórico, a renda, o prazo e o valor. Use a lista para saber onde pedir proposta primeiro.'],
  ['O que falta para saber o custo total?', 'O IOF, as tarifas e os seguros. Eles entram no custo efetivo total (CET), que o banco é obrigado a informar antes de você assinar. Compare sempre o CET das propostas.'],
  ['Por que alguns bancos não aparecem?', 'Porque não informaram operações desse tipo na semana, ou porque a taxa ficou abaixo da Selic. Também tiramos os bancos que só financiam caminhões e máquinas.'],
  ['Posso levar minha dívida para um banco mais barato?', 'Pode. É a portabilidade de crédito: o novo banco quita a dívida antiga e você continua pagando no novo, sem IOF outra vez sobre o saldo. O banco atual não pode impedir.'],
  ['Vocês ganham algo com a lista?', 'Não. Nenhum banco paga para aparecer nem para ficar mais acima. A ordem sai da taxa.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito rinde">
<section class="calc-cab ch-cab"><img src="../assets/img/br-juros.webp" alt="Uma calculadora segura notas e um sinal de porcentagem ao lado de um banco" width="900" height="637"><div class="migas"><a href="index.html">Início</a> › Juros dos bancos</div><h1>Qual banco cobra menos juros</h1><p>Escolha o tipo de empréstimo e veja quanto você pagaria em cada banco, do mais barato ao mais caro.</p><p class="sello" id="ju-data" role="status">Buscando as taxas…</p></section>
<div class="ch-panel" id="ju-painel" hidden>
<section class="escenario" aria-label="Seu empréstimo">
<div class="campo"><label for="ju-tipo">Tipo de empréstimo</label><select id="ju-tipo"></select></div>
<div class="campo"><label for="ju-valor">Quanto você precisa (ou deve), em reais</label><input id="ju-valor" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="ju-k">Em quantas parcelas mensais</label><input id="ju-k" type="number" inputmode="numeric" min="1" max="480"></div>
<div class="campo"><label for="ju-banco">Seu banco hoje</label><select id="ju-banco"></select><small>Mostramos quanto você paga a mais nele.</small></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="ju-resultado" aria-live="polite"></div></section>
</div>
<section class="guia" id="ju-todos" hidden><h2>Qual empréstimo custa menos</h2><div id="ju-tabela"></div><p class="aviso">«A do meio» é a taxa que deixa metade dos bancos acima e metade abaixo. Nos imóveis falta somar a TR.</p></section>
<section class="guia"><h2>Como comparamos</h2>
<p>Usamos a taxa média ao mês que cada banco informou ao Banco Central no último período publicado, sempre com juros prefixados. Nos imóveis os dados são mensais. A parcela é fixa (tabela Price).</p>
<p>Os bancos de montadoras aparecem com um aviso, porque em geral só financiam a própria marca e às vezes fazem promoções de fábrica.</p>
<h2>Antes de assinar</h2><ul><li>Peça o CET por escrito em pelo menos três bancos.</li><li>Se você tem salário com carteira, aposentadoria ou cargo público, comece pelo consignado: costuma custar menos.</li><li>Troque o rotativo e o cheque especial por um empréstimo mais barato o quanto antes.</li><li>Desconfie de quem pede depósito adiantado para liberar o dinheiro. É golpe.</li></ul>
<h2>Perguntas frequentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>Também pode ajudar</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De onde vêm os dados:</strong> <a href="https://dadosabertos.bcb.gov.br/dataset/taxas-de-juros-de-operacoes-de-credito" target="_blank" rel="noopener">Banco Central do Brasil, taxas de juros por instituição financeira</a> (<a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">ODbL</a>). A ordem e as contas são nossas. Não é uma página oficial nem uma recomendação de crédito.</p>
</main>` });
