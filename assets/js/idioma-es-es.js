/* Textos de la interfaz en español de España (páginas de es/). Mismas claves que ES en core.js. */
(function () {
  'use strict';
  window.Calc.textos['es-ES'] = {
    locale: 'es-ES', inicio: 'Inicio', pais: 'País', prontito: 'muy pronto', principal: 'Principal',
    cats: { impuestos: 'Impuestos', trabajo: 'Trabajo y nómina', jubilacion: 'Pensiones y jubilación', finanzas: 'Hipoteca, préstamos y ahorro', negocios: 'Autónomos y empresas', fechas: 'Fechas y plazos', hogar: 'Vivienda, coche y hogar', utiles: 'Ayudas sociales' },
    bienvenida: `<h1>Calculadoras de nómina, impuestos, pensiones e hipoteca para España</h1>
          <p class="lead">Cifras de 2027 con fecha y fuente, el resultado explicado con palabras sencillas y escenarios para comparar antes de decidir.</p>`,
    menu: z => [['es/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['es/perfil.html', 'Mi perfil']],
    pie: 'Todacuenta: calculadoras gratuitas para el día a día. Los resultados son estimaciones orientativas:',
    pieFuentes: 'Cada calculadora indica de dónde salen sus cifras y cuándo se actualizaron.', piePagina: 'Pie de página',
    pieMenu: [['es/index.html', 'Todas las calculadoras'], ['es/comunidades.html', 'Impuestos por comunidad'], ['es/quienes-somos.html', 'Quiénes somos y cómo calculamos'], ['es/contacto.html', 'Contacto'], ['es/privacidad.html', 'Privacidad y cookies']],
    consejos: {
      impuestos: 'para decisiones importantes, consulta con un asesor fiscal o con la administración',
      jubilacion: 'antes de decidir, comprueba tu vida laboral y pide una simulación en Tu Seguridad Social',
      trabajo: 'ante un despido o un conflicto, consulta con tu sindicato o con un abogado laboralista',
      finanzas: 'antes de firmar, revisa las condiciones finales con tu entidad',
      negocios: 'para decisiones importantes de tu negocio, apóyate en una gestoría',
      utiles: 'el organismo que concede la ayuda es quien decide si tienes derecho',
      otro: 'comprueba los datos antes de tomar decisiones importantes'
    },
    noEsta: 'No encontramos esta calculadora.', actualizados: 'Valores actualizados a', verEn: 'Ver importes en', verEnCampo: 'Ver importes en:',
    comparar: '¿Y si…? Comparar con otro escenario', sinComparar: 'Quitar la comparación', copiar: 'Copiar resultado', copiado: '¡Copiado!', noCopiado: 'No se ha podido copiar', reiniciar: 'Volver a los valores iniciales',
    comoSeCalcula: 'Cómo se calcula.', fuentes: 'Fuentes', fuentesOficiales: 'Fuentes', revision: 'Última revisión', completar: 'Rellena los datos para ver el resultado.', revisar: 'Revisa los datos introducidos.',
    escenario: 'Escenario', quitar: 'Quitar', iguales: 'Los dos escenarios dan <strong>el mismo resultado</strong>.',
    diferencia: (l, monto, mas, pct) => `En el escenario B, el resultado (${l}) es <strong>${monto} ${mas ? 'mayor' : 'menor'}</strong> que en el A${pct}.`,
    dolar: 'Dólar', porDolar: 'por dólar', cotizacion: 'Cotización', ej: 'ej.', Ej: 'Ej.',
    calculadoras: n => `${n} calculadora${n > 1 ? 's' : ''}`,
    tablero: 'Tu panel', segunPerfil: 'Montado según tu perfil', cambiarPerfil: 'Cambiar perfil',
    armarPerfil: '<a href="perfil.html">Crea tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos plazos.',
    preguntale: 'Pregúntale a la calculadora', calcular: 'Calcular', buscar: (n, z) => `Buscar entre las ${n} calculadoras nacionales${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: finiquito, hipoteca, IRPF, paro, autónomos…',
    zocalo: { hoy: 'Hoy', nombre: 'Novedades y plazos', pausar: 'Pausar', seguir: 'Continuar', hasta: f => `hasta el ${f}` },
    sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', mostrando: () => 'Todas las calculadoras de esta página usan las normas y las cifras de España.',
    noEntendi: t => `No lo he entendido bien. Prueba a escribir el tema: ${t}…`, teLlevo: 'Te llevo a: ', verZona: n => `Ver las calculadoras de ${n}`,
    ejemplos: ['cuánto cobro neto con 30000 euros'], temas: 'nómina, finiquito, hipoteca, paro', cadaMes: 'Cada mes',
    perfil: { titulo: 'Mi perfil', bajada: 'Marca lo que eres y montamos tu panel: las calculadoras que te sirven y tus próximos plazos. Se guarda solo en este navegador, no se envía a ningún sitio.', vencimientos: 'Tus próximos plazos', nota: 'Fechas generales: compruébalas en la web oficial.', calcs: 'Tus calculadoras', sinVenc: 'No hay plazos para este perfil.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no has elegido un perfil.' }
  };
})();
