/* Textos da interface em português de Portugal. Mesmas chaves que ES em core.js. */
(function () {
  'use strict';
  window.Calc.textos['pt-PT'] = {
    locale: 'pt-PT', inicio: 'Início', pais: 'País', prontito: 'em breve', principal: 'Principal',
    cats: { impuestos: 'Impostos', trabajo: 'Trabalho e salário', jubilacion: 'Reforma e pensões', finanzas: 'Finanças pessoais', negocios: 'Recibos verdes e empresas', fechas: 'Datas e prazos', hogar: 'Casa, carro e energia', utiles: 'Apoios sociais e família' },
    bienvenida: `<h1>Calculadoras de salário, IRS, reforma e casa em Portugal</h1>
          <p class="lead">Valores oficiais com data e fonte, o resultado explicado em palavras simples e cenários para comparar antes de decidir.</p>`,
    menu: z => [['pt/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['pt/perfil.html', 'O meu perfil']],
    pie: 'Todacuenta: calculadoras gratuitas para o dia a dia. Os resultados são estimativas para orientação:',
    pieFuentes: 'Cada calculadora mostra de onde vêm os valores e a data da última atualização.', piePagina: 'Rodapé',
    pieMenu: [['pt/index.html', 'Todas as calculadoras'], ['pt/distritos.html', 'Mapa por distrito'], ['pt/sobre.html', 'Quem somos e como calculamos'], ['pt/contacto.html', 'Contacto'], ['pt/privacidade.html', 'Privacidade e cookies']],
    consejos: {
      impuestos: 'para decisões importantes, consulte um contabilista ou a Autoridade Tributária',
      jubilacion: 'antes de pedir a pensão, use o simulador da Segurança Social Direta, que conhece a sua carreira',
      trabajo: 'em caso de despedimento ou conflito, fale com a ACT, o sindicato ou um advogado',
      finanzas: 'antes de investir ou contratar crédito, confirme as condições finais com o banco',
      negocios: 'para decisões importantes do seu negócio, fale com um contabilista certificado',
      utiles: 'quem decide o direito ao apoio é a Segurança Social',
      otro: 'confirme os dados antes de tomar decisões importantes'
    },
    noEsta: 'Não encontrámos esta calculadora.', actualizados: 'Valores atualizados em', verEn: 'Ver valores em', verEnCampo: 'Ver valores em:',
    comparar: 'E se…? Comparar com outro cenário', sinComparar: 'Tirar a comparação', copiar: 'Copiar resultado', copiado: 'Copiado!', noCopiado: 'Não foi possível copiar', reiniciar: 'Voltar aos valores iniciais',
    comoSeCalcula: 'Como se calcula.', fuentes: 'Fontes', fuentesOficiales: 'Fontes', revision: 'Última revisão', completar: 'Preencha os dados para ver o resultado.', revisar: 'Confira os dados que escreveu.',
    escenario: 'Cenário', quitar: 'Tirar', iguales: 'Os dois cenários dão <strong>o mesmo resultado</strong>.',
    diferencia: (l, monto, mas, pct) => `No cenário B, o resultado (${l}) dá <strong>${monto} a ${mas ? 'mais' : 'menos'}</strong> do que no A${pct}.`,
    dolar: 'Dólar', porDolar: 'por dólar (venda)', cotizacion: 'Cotação', ej: 'ex.', Ej: 'Ex.',
    calculadoras: n => `${n} calculadora${n > 1 ? 's' : ''}`,
    tablero: 'O seu painel', segunPerfil: 'Montado de acordo com o seu perfil', cambiarPerfil: 'Mudar o perfil',
    armarPerfil: '<a href="perfil.html">Monte o seu perfil</a> e mostramos só o que lhe serve, com os seus próximos prazos.',
    preguntale: 'Pergunte à calculadora', calcular: 'Calcular', buscar: (n, z) => `Procurar entre as ${n} calculadoras nacionais${z ? ` (e ${z})` : ''}`, buscarEj: 'Ex.: salário líquido, IMT, férias, recibos verdes…',
    zocalo: { hoy: 'Hoje', nombre: 'Notícias e prazos', pausar: 'Pausar', seguir: 'Continuar', hasta: f => `até ${f}` },
    sinResultados: 'Nenhuma calculadora com esse nome. Experimente outra palavra.', mostrando: () => 'Todas as calculadoras desta página usam as regras e os valores de Portugal.',
    noEntendi: t => `Não percebi bem. Experimente dizer o tema: ${t}…`, teLlevo: 'A abrir: ', verZona: n => `Ver os dados: ${n}`,
    ejemplos: ['quanto recebo líquido com 1500 euros'], temas: 'salário, férias, IRS, crédito à habitação', cadaMes: 'Todos os meses',
    perfil: { titulo: 'O meu perfil', bajada: 'Marque o que se aplica a si e montamos o seu painel: as calculadoras que lhe servem e os seus próximos prazos. Fica guardado só neste navegador, nada é enviado.', vencimientos: 'Os seus próximos prazos', nota: 'Datas gerais: confirme no organismo oficial.', calcs: 'As suas calculadoras', sinVenc: 'Não há prazos para este perfil.', elegi: 'Escolha pelo menos um perfil acima.', vacio: 'Ainda não escolheu um perfil.' }
  };
})();
