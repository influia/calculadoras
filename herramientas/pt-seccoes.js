/* Texto fixo de pt/luz-hora-a-hora.html e pt/combustivel-mais-barato.html. Os preços são postos por pt-luz-ui.js e pt-combustivel-ui.js no navegador. */
'use strict';
const perguntas = (faq, esc) => `<h2>Perguntas frequentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`;
const LUZ = [
  ['É o preço que vou pagar na fatura?', 'Não exatamente. É o preço do mercado com o acesso às redes e os impostos. O seu fornecedor soma ainda as perdas da rede, outros custos e a sua margem. O que serve é a comparação entre horas.'],
  ['Tenho um preço fixo, serve-me?', 'Se paga o mesmo a qualquer hora, não poupa mudando o horário. Se tem tarifa bi-horária, veja sobretudo se está em horas de vazio. Quem ganha com isto é quem tem uma tarifa indexada ao mercado.'],
  ['O que é uma tarifa indexada?', 'É um contrato em que o preço da energia muda com o mercado. Pode sair mais barata, mas nos meses maus sobe. Confirme no contrato se o seu preço muda por hora ou se é uma média do mês.'],
  ['A que horas saem os preços de amanhã?', 'O mercado publica-os ao início da tarde. Aqui aparecem pouco depois.'],
  ['Serve para os Açores e a Madeira?', 'Não. As ilhas não estão ligadas ao mercado ibérico e têm outras tarifas e outro IVA.']
];
const GAS = [
  ['De onde vêm os preços?', 'Da Direção-Geral de Energia e Geologia (DGEG). Os postos são obrigados a comunicar-lhe os preços que praticam.'],
  ['De quanto em quanto tempo se atualizam?', 'Vamos buscá-los várias vezes por dia. Em cada posto mostramos quando comunicou o preço. Se o mudou depois, vale o da bomba.'],
  ['Os descontos estão incluídos?', 'Não. São os preços para qualquer cliente, sem cartões, aplicações nem talões de supermercado.'],
  ['Porque não aparece um posto que conheço?', 'Pode não vender o combustível que escolheu ou ter comunicado um preço que parece um erro, que não mostramos.'],
  ['Como calculam a distância?', 'Medimos em linha reta e somamos 30 %, que é mais ou menos o que se faz a mais por estrada. Confirme o caminho no mapa.'],
  ['Guardam a minha localização?', 'Não. Usa-se só no seu navegador para ordenar os postos e perde-se quando fecha a página.']
];
module.exports = ({ esc }) => [{
  ruta: 'pt/luz-hora-a-hora.html', nome: 'A luz hora a hora', scripts: ['paises/pt-luz-ui.js'], llamada: 'Calc.paginaLuzPT()', faq: LUZ,
  titulo: 'Preço da luz hoje, hora a hora', desc: 'O preço da eletricidade hoje e amanhã em Portugal, hora a hora: qual é a hora mais barata e quando ligar a máquina ou carregar o carro.',
  html: `<main class="envoltura especial">
<section class="calc-cab ch-cab">{{DIBUJO}}<div class="migas"><a href="index.html">Início</a> › A luz hora a hora</div><h1>O preço da luz, hora a hora</h1><p>Veja que horas são baratas hoje e amanhã, e quando ligar a máquina da roupa, o forno ou carregar o carro.</p><p class="sello" id="lz-data" role="status">A procurar os preços de hoje…</p></section>
<div id="lz-painel" hidden>
<p class="aviso" id="lz-velho" hidden>O acesso às redes é calculado com as tarifas de <span id="lz-ano"></span>.</p>
<div class="campo"><label for="lz-tipo">A sua tarifa</label><select id="lz-tipo"><option value="simples">Simples: o mesmo acesso às redes a qualquer hora</option><option value="bi">Bi-horária, ciclo diário: vazio das 22h às 8h</option></select></div>
<div class="ch-panel">
<section class="escenario" aria-label="Preço por horas"><div class="chips" id="lz-dias" role="group" aria-label="Dia"></div><div id="lz-grafico"></div><p class="aviso">Toque numa barra para ver essa hora.</p></section>
<section class="escenario" aria-label="Detalhe da hora"><div id="lz-detalhe" aria-live="polite"></div></section>
</div>
<dl class="datos lz-datos" id="lz-resumo"></dl>
<h2>Quando é que ligo?</h2>
<div class="ch-panel">
<section class="escenario" aria-label="O seu aparelho"><div class="campo"><label for="lz-aparelho">O que vai usar?</label><select id="lz-aparelho"><option value="roupa">Máquina da roupa</option><option value="loica">Máquina da loiça</option><option value="secar">Máquina de secar</option><option value="forno">Forno</option><option value="termo">Termoacumulador</option><option value="carro">Carro elétrico</option><option value="outro">Outro</option></select></div>
<div class="campos"><div class="campo"><label for="lz-kwh">Consumo de cada uso, em kWh</label><input id="lz-kwh" type="text" inputmode="decimal" value="0,8"><small>É aproximado. Veja a etiqueta do aparelho.</small></div><div class="campo"><label for="lz-horas">Quanto tempo dura</label><select id="lz-horas">${[1, 2, 3, 4, 5, 6, 8].map(h => `<option value="${h}"${h === 2 ? ' selected' : ''}>${h} ${h === 1 ? 'hora' : 'horas'}</option>`).join('')}</select></div></div></section>
<section class="escenario" aria-label="Melhor momento"><div id="lz-plano" aria-live="polite"></div></section>
</div>
<details class="lz-todas"><summary>Ver todas as horas numa tabela</summary><div class="tabla-ancha" id="lz-tabela"></div></details>
</div>
<section id="lz-evolucao" hidden><h2>Os últimos 30 dias</h2><div class="grafico" id="lz-evolucao-caixa"></div></section>
<section class="guia"><h2>Porque muda de hora para hora</h2><p>Portugal e Espanha partilham o mesmo mercado. Em cada hora o preço depende de quanta luz se gasta e de quanto produzem o sol, o vento e a água. Ao meio-dia há muito sol e costuma descer; ao fim da tarde, quando todos chegam a casa, sobe.</p>
<p>Além da energia paga o acesso às redes. Na tarifa simples é igual a qualquer hora. Na bi-horária é mais barato no vazio, das 22h às 8h no ciclo diário.</p>
<h2>Como pagar menos</h2><ul><li>Mude primeiro o que mais gasta: carro elétrico, termoacumulador, máquina de secar e aquecimento.</li><li>Se tem painéis solares, use os aparelhos ao meio-dia.</li><li>Reveja a potência contratada: paga-se todos os dias, mesmo sem nada ligado.</li></ul>
<p>Também lhe pode servir: <a href="fatura-luz.html">calcular a sua fatura da luz</a>, <a href="bi-horario.html">tarifa simples ou bi-horária</a> e <a href="consumo-eletrodomesticos.html">quanto gasta cada eletrodoméstico</a>.</p>
${perguntas(LUZ, esc)}</section>
<p class="fuente"><strong>De onde vêm os dados:</strong> preço do mercado diário em Portugal, <a href="https://www.omie.es/pt" target="_blank" rel="noopener">OMIE</a>, em hora de Portugal continental. Fazemos a média dos quatro quartos de cada hora. Acesso às redes de 2027: <a href="https://www.erse.pt/atividade/regulacao/tarifas-e-precos-eletricidade/" target="_blank" rel="noopener">ERSE</a>. Impostos: 0,001 € por kWh de imposto especial e 23 % de IVA. O OMIE e a ERSE não participam neste site.</p>
</main>` }, {
  ruta: 'pt/combustivel-mais-barato.html', nome: 'Combustível mais barato', scripts: ['paises/pt-combustivel-ui.js'], llamada: 'Calc.paginaCombustivelPT()', faq: GAS,
  titulo: 'Posto de combustível mais barato perto de si', desc: 'Encontre a gasolina e o gasóleo mais baratos da sua zona com os preços oficiais da DGEG, e veja se compensa a viagem.',
  html: `<main class="envoltura especial">
<section class="calc-cab ch-cab">{{DIBUJO}}<div class="migas"><a href="index.html">Início</a> › Combustível mais barato</div><h1>O combustível mais barato, e se compensa ir</h1><p>Compare os preços oficiais da sua zona. Se usar a localização, descontamos o que gasta para lá chegar.</p><p class="sello" id="gs-data" role="status">A procurar os preços de hoje…</p></section>
<div class="ch-panel" id="gs-panel" hidden>
<section class="escenario" aria-label="O seu abastecimento">
<button type="button" id="gs-perto">Procurar perto de mim</button><p class="aviso" id="gs-lugar" role="status"></p>
<div class="campos" id="gs-onde"><div class="campo"><label for="gs-zona">Distrito</label><select id="gs-zona"></select></div><div class="campo"><label for="gs-mun">Concelho</label><select id="gs-mun"></select></div></div>
<div class="campos" id="gs-volta" hidden><div class="campo"><label for="gs-raio">Até onde iria</label><select id="gs-raio">${[3, 5, 10, 20, 40].map(k => `<option value="${k}"${k === 10 ? ' selected' : ''}>${k} km</option>`).join('')}</select></div><div class="campo"><button type="button" class="sec" id="gs-outra">Escolher distrito</button></div></div>
<div class="campos"><div class="campo"><label for="gs-prod">Combustível</label><select id="gs-prod"></select></div><div class="campo"><label for="gs-litros">Litros que vai meter</label><input id="gs-litros" type="text" inputmode="decimal"></div></div>
<div class="campo"><label for="gs-consumo">Consumo do seu carro aos 100 km, em litros</label><input id="gs-consumo" type="text" inputmode="decimal"><small>Só se usa com a localização, para calcular o custo da viagem.</small></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="gs-resultado" aria-live="polite"></div></section>
</div>
<section id="gs-evolucao" hidden><h2>Como vai o preço</h2><div class="grafico" id="gs-evolucao-caixa"></div></section>
<section id="gs-mapa" hidden><h2>Do distrito mais barato ao mais caro</h2><div id="gs-distritos"></div></section>
<section class="guia"><h2>Quando compensa o desvio</h2><p>Com 40 litros, cada 5 cêntimos de diferença são 2 €. Um carro que gasta 6,5 litros aos 100 km consome cerca de 12 cêntimos por quilómetro com a gasolina a 1,90 €. Um desvio de 8 km para ir e 8 para voltar já come esses 2 €.</p>
<h2>Como gastar menos</h2><ul><li>Evite abastecer na autoestrada: costuma ser mais caro.</li><li>Compare o preço final, com o seu cartão ou talão de desconto.</li><li>Leve os pneus com a pressão certa e tire as barras do tejadilho se não as usa.</li></ul>
<p>Também lhe pode servir: <a href="custo-viagem.html">quanto custa uma viagem</a>, <a href="custo-carro.html">quanto custa ter carro</a> e <a href="carro-eletrico.html">carro elétrico ou a gasolina</a>.</p>
${perguntas(GAS, esc)}</section>
<p class="fuente"><strong>De onde vêm os dados:</strong> <a href="https://precoscombustiveis.dgeg.gov.pt/" target="_blank" rel="noopener">Preços dos Combustíveis Online, DGEG</a>. Agrupamos os postos por distrito, calculamos as médias e não mostramos os preços que são claramente um erro. A DGEG não participa neste site.</p>
</main>` }];
