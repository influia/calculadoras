/* Textos da interface em português (páginas do Brasil). Mesmas chaves que ES em core.js. */
(function () {
  'use strict';
  window.Calc.textos.pt = {
    locale: 'pt-BR', inicio: 'Início', pais: 'País', prontito: 'em breve', principal: 'Principal',
    cats: { impuestos: 'Impostos', trabajo: 'Trabalho e salário', jubilacion: 'INSS e aposentadoria', finanzas: 'Finanças pessoais', negocios: 'MEI, empresas e vendas', fechas: 'Datas e prazos', hogar: 'Casa, carro e família', utiles: 'Benefícios sociais' },
    bienvenida: `<h1>Calculadoras de salário, impostos, aposentadoria e finanças do Brasil</h1>
          <p class="lead">Valores oficiais com data e fonte, o resultado explicado em palavras simples e cenários para comparar antes de decidir.</p>`,
    menu: z => [['br/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['br/perfil.html', 'Meu perfil']],
    pie: 'Todacuenta: calculadoras gratuitas para o dia a dia. Os resultados são estimativas para orientação:',
    pieFuentes: 'Cada calculadora mostra de onde vêm os valores e a data da última atualização.', piePagina: 'Rodapé',
    pieMenu: [['br/index.html', 'Todas as calculadoras'], ['br/estados.html', 'Impostos por estado'], ['br/sobre.html', 'Quem somos e como calculamos'], ['br/contato.html', 'Contato'], ['br/privacidade.html', 'Privacidade e cookies']],
    consejos: {
      impuestos: 'para decisões importantes, consulte um contador ou o órgão oficial',
      jubilacion: 'antes de pedir o benefício, confira seu extrato no Meu INSS ou fale com um especialista em previdência',
      trabajo: 'em caso de demissão ou conflito, procure o sindicato ou um advogado trabalhista',
      finanzas: 'antes de investir ou contratar crédito, confira as condições finais com a instituição',
      negocios: 'para decisões importantes do seu negócio, conte com um contador',
      utiles: 'quem decide o direito ao benefício é o órgão responsável',
      otro: 'confira os dados antes de tomar decisões importantes'
    },
    noEsta: 'Não encontramos esta calculadora.', actualizados: 'Valores atualizados em', verEn: 'Ver valores em', verEnCampo: 'Ver valores em:',
    comparar: 'E se…? Comparar com outro cenário', sinComparar: 'Tirar a comparação', copiar: 'Copiar resultado', copiado: 'Copiado!', noCopiado: 'Não foi possível copiar', reiniciar: 'Voltar aos valores iniciais',
    comoSeCalcula: 'Como é calculado.', fuentes: 'Fontes', fuentesOficiales: 'Fontes', revision: 'Última revisão', completar: 'Preencha os dados para ver o resultado.', revisar: 'Confira os dados informados.',
    escenario: 'Cenário', quitar: 'Tirar', iguales: 'Os dois cenários dão <strong>o mesmo resultado</strong>.',
    diferencia: (l, monto, mas, pct) => `No cenário B, o resultado (${l}) dá <strong>${monto} a ${mas ? 'mais' : 'menos'}</strong> que no A${pct}.`,
    dolar: 'Dólar', porDolar: 'por dólar (venda)', cotizacion: 'Cotação', ej: 'ex.', Ej: 'Ex.',
    calculadoras: n => `${n} calculadora${n > 1 ? 's' : ''}`,
    tablero: 'Seu painel', segunPerfil: 'Montado de acordo com o seu perfil', cambiarPerfil: 'Mudar perfil',
    armarPerfil: '<a href="perfil.html">Monte seu perfil</a> e mostramos só o que serve para você, com seus próximos vencimentos.',
    preguntale: 'Pergunte à calculadora', calcular: 'Calcular', buscar: (n, z) => `Buscar entre as ${n} calculadoras nacionais${z ? ` (e ${z})` : ''}`, buscarEj: 'Ex.: rescisão, IPVA, férias, MEI, financiamento…',
    zocalo: { hoy: 'Hoje', nombre: 'Notícias e prazos', pausar: 'Pausar', seguir: 'Continuar', hasta: f => `até ${f}` },
    sinResultados: 'Nenhuma calculadora com esse nome. Tente outra palavra.', mostrando: () => 'Todas as calculadoras desta página usam as regras e os valores do Brasil.',
    noEntendi: t => `Não entendi bem. Tente dizer o tema: ${t}…`, teLlevo: 'Levando você para: ', verZona: n => `Ver as calculadoras: ${n}`,
    ejemplos: ['quanto sobra de um salário de 4000'], temas: 'salário, férias, rescisão, financiamento', cadaMes: 'Todo mês',
    perfil: { titulo: 'Meu perfil', bajada: 'Marque o que você é e montamos seu painel: as calculadoras que servem para você e seus próximos vencimentos. Fica salvo só neste navegador, nada é enviado.', vencimientos: 'Seus próximos vencimentos', nota: 'Datas gerais: confirme no órgão oficial.', calcs: 'Suas calculadoras', sinVenc: 'Não há vencimentos para este perfil.', elegi: 'Escolha pelo menos um perfil acima.', vacio: 'Você ainda não escolheu um perfil.' }
  };
})();
