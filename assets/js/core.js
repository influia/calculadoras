/* Calculadoras — núcleo compartido.
   Cada país vive en assets/js/paises/<codigo>.js y registra sus datos y calculadoras.
   Las calculadoras que sirven en cualquier país están en assets/js/general.js. */
(function () {
  'use strict';

  /* ---------- Países ---------- */
  const PEGADO = ['pt', 'mx', 'cl', 'pe', 'co', 'ec', 'pa', 'do', 'cr', 'gt', 'hn', 'sv', 'cu', 've', 'ni', 'pr']; // idiomas que escriben el porcentaje sin espacio
  const PAISES = [
    { id: 'ar', nombre: 'Argentina', moneda: 'ARS', locale: 'es-AR', activo: true, zonas: { url: 'ar/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales' }, destacado: { url: 'ar/dolar.html', nombre: 'Dólar', titulo: 'Dólar hoy', texto: 'Todos los tipos de dólar, los bancos, la historia, las noticias y sus calculadoras.' }, secciones: [
      { url: 'ar/changuito.html', titulo: '¿Dónde sale menos tu compra?', texto: 'Armá tu lista y compará el total en los supermercados de tu zona, con precios de todos los días.', boton: 'Changuito', color: 'azul', dibujo: 'assets/img/changuito.webp', icono: 'assets/img/changuito-boton.webp' },
      { url: 'ar/inflacion-y-sueldo.html', titulo: '¿Cuánto perdió tu sueldo?', texto: 'Compará tu sueldo con la inflación y mirá cuánto tendrías que ganar hoy.', boton: 'Tu sueldo', color: 'sol', dibujo: 'assets/img/sueldo.webp', icono: 'assets/img/sueldo-boton.webp' },
      { url: 'ar/alquileres.html', titulo: 'Alquileres e inflación', texto: 'Cuánto vas a pagar desde el próximo aumento de tu contrato, y la inflación mes a mes.', boton: 'Alquileres', color: 'agua', dibujo: 'assets/img/alquileres.webp', icono: 'assets/img/alquileres-boton.webp' },
      { url: 'ar/donde-rinde-mas.html', titulo: 'Dónde rinde más tu plata', texto: 'Qué banco o billetera paga más hoy para tu monto, y si le ganás a la inflación.', boton: 'Tu plata', color: 'violeta', dibujo: 'assets/img/rinde.webp', icono: 'assets/img/rinde-boton.webp' },
      { url: 'ar/cuando-cobro.html', titulo: 'Cuándo y cuánto cobro', texto: 'Jubilados, pensionados y AUH: el día y el monto de tu cobro de ANSES, con el final de tu DNI.' }] },
    /* Comparte las calculadoras generales, pero tiene página de inicio y textos propios (mx.js) */
    { id: 'mx', nombre: 'México', moneda: 'MXN', locale: 'es-MX', activo: true, idioma: 'mx', inicio: 'mx/index.html', zonas: { url: 'mx/estados.html', nombre: 'Estados', adjetivo: 'estatales', enMapa: true }, secciones: [
      { url: 'mx/gasolina.html', titulo: 'Gasolina más barata cerca de ti', texto: 'Qué gasolineras de tu zona cobran menos la Magna, la Premium y el diésel, con precios de cada día.', boton: 'Gasolina', color: 'verde', dibujo: 'assets/img/gasolina.webp', icono: 'assets/img/gasolina-boton.webp' },
      { url: 'mx/super.html', titulo: '¿Qué súper es más barato?', texto: 'Arma tu lista y compara el total en los supermercados de tu ciudad, con precios de Profeco.', boton: 'Súper', color: 'azul', dibujo: 'assets/img/changuito.webp', icono: 'assets/img/changuito-boton.webp' }] },
    { id: 'es', nombre: 'España', moneda: 'EUR', locale: 'es-ES', activo: true, idioma: 'es-ES', portada: 'es/index.html', zonas: { url: 'es/comunidades.html', nombre: 'Comunidades', adjetivo: 'autonómicas' } },
    { id: 'co', nombre: 'Colombia', moneda: 'COP', locale: 'es-CO', activo: true, idioma: 'co', inicio: 'co/index.html', zonas: { url: 'co/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'co/donde-rinde-mas.html', titulo: 'Dónde rinde más tu plata', texto: 'Qué banco paga más hoy en CDT y en cuentas de ahorros, para tu monto y tu plazo.', boton: 'Tu plata', color: 'violeta', dibujo: 'assets/img/rinde.webp', icono: 'assets/img/rinde-boton.webp' },
      { url: 'co/dolar.html', titulo: 'Dólar hoy en Colombia', texto: 'La TRM de hoy y la de mañana, cómo viene, un conversor y cuánto valía cualquier día.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/co-dolar.webp', icono: 'assets/img/co-dolar-boton.webp' }] },
    { id: 'cl', nombre: 'Chile', moneda: 'CLP', locale: 'es-CL', activo: true, idioma: 'cl', inicio: 'cl/index.html', zonas: { url: 'cl/regiones.html', nombre: 'Regiones', adjetivo: 'regionales', enMapa: true }, secciones: [
      { url: 'cl/bencina.html', titulo: 'Bencina más barata cerca de ti', texto: 'Qué estaciones de tu comuna cobran menos la 93, la 95, la 97, el diésel y la parafina.', boton: 'Bencina', color: 'verde', dibujo: 'assets/img/cl-bencina.webp', icono: 'assets/img/cl-bencina-boton.webp' },
      { url: 'cl/feria-o-super.html', titulo: '¿Feria o supermercado?', texto: 'Compara tu compra en la feria, el súper, la carnicería y la panadería de tu región, con precios de cada semana.', boton: 'Feria', color: 'sol', dibujo: 'assets/img/feria.webp', icono: 'assets/img/feria-boton.webp' }] },
    { id: 'pe', nombre: 'Perú', moneda: 'PEN', locale: 'es-PE', activo: true, idioma: 'pe', inicio: 'pe/index.html', zonas: { url: 'pe/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'pe/dolar.html', titulo: 'Dólar hoy en Perú', texto: 'El precio del Banco Central, si te dan un buen cambio y cuánto valía cualquier día.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/pe-dolar.webp', icono: 'assets/img/pe-dolar-boton.webp' },
      { url: 'pe/inflacion.html', titulo: '¿Tu sueldo le gana a la inflación?', texto: 'Cuánto tendrías que ganar hoy para comprar lo mismo que antes, y la inflación mes a mes.', boton: 'Tu sueldo', color: 'sol', dibujo: 'assets/img/sueldo.webp', icono: 'assets/img/sueldo-boton.webp' }] },
    { id: 'uy', nombre: 'Uruguay', moneda: 'UYU', locale: 'es-UY', activo: true, idioma: 'uy', inicio: 'uy/index.html', zonas: { url: 'uy/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'uy/dolar.html', titulo: 'Dólar hoy en Uruguay', texto: 'A cuánto compra y vende el BROU, cómo viene, el peso argentino y cuánto valía cualquier día.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/uy-dolar.webp', icono: 'assets/img/uy-dolar-boton.webp' },
      { url: 'uy/alquileres.html', titulo: 'Alquileres e inflación', texto: 'Cuánto sube tu alquiler según el contrato y cuánto vale hoy la plata de antes.', boton: 'Alquileres', color: 'agua', dibujo: 'assets/img/alquileres.webp', icono: 'assets/img/alquileres-boton.webp' }] },
    { id: 'py', nombre: 'Paraguay', moneda: 'PYG', locale: 'es-PY', activo: true, idioma: 'py', inicio: 'py/index.html', zonas: { url: 'py/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'py/dolar.html', titulo: 'Qué casa de cambio conviene', texto: 'Dólares, reales, pesos y euros: quién cobra menos y quién paga más ahora.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/py-dolar.webp', icono: 'assets/img/py-dolar-boton.webp' },
      { url: 'py/combustibles.html', titulo: 'Nafta: qué marca cobra menos', texto: 'El precio de cada emblema, cuánto sale llenar tu tanque y cuánto gastás por mes.', boton: 'Nafta', color: 'azul', dibujo: 'assets/img/py-nafta.webp', icono: 'assets/img/py-nafta-boton.webp' }] },
    { id: 'ec', nombre: 'Ecuador', moneda: 'USD', locale: 'es-EC', activo: true, idioma: 'ec', inicio: 'ec/index.html', zonas: { url: 'ec/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales', enMapa: true }, secciones: [
      { url: 'ec/combustibles.html', titulo: 'Cuánto cuesta llenar el tanque', texto: 'Extra, Ecopaís, Súper y diésel: los precios de este mes y cómo cambiaron en el año.', boton: 'Gasolina', color: 'azul', dibujo: 'assets/img/ec-gasolina.webp', icono: 'assets/img/ec-gasolina-boton.webp' },
      { url: 'ec/donde-rinde-mas.html', titulo: 'Dónde rinde más tu plata', texto: 'Qué banco o cooperativa paga más por una póliza, para tu monto y tu plazo.', boton: 'Tu plata', color: 'violeta', dibujo: 'assets/img/rinde.webp', icono: 'assets/img/rinde-boton.webp' }] },
    { id: 'pa', nombre: 'Panamá', moneda: 'PAB', locale: 'es-PA', activo: true, idioma: 'pa', inicio: 'pa/index.html', zonas: { url: 'pa/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales', enMapa: true }, secciones: [
      { url: 'pa/gasolina.html', titulo: 'Precio de la gasolina hoy', texto: 'El máximo de tu zona y qué estaciones suelen cobrar menos la de 91, la de 95 y el diésel.', boton: 'Gasolina', color: 'verde', dibujo: 'assets/img/gasolina.webp', icono: 'assets/img/gasolina-boton.webp' },
      { url: 'pa/super.html', titulo: '¿Qué súper es más barato?', texto: 'Arma tu lista y compara el Rey, Super 99, Xtra y otros, con precios de Acodeco.', boton: 'Súper', color: 'azul', dibujo: 'assets/img/changuito.webp', icono: 'assets/img/changuito-boton.webp' }] },
    { id: 'ni', nombre: 'Nicaragua', moneda: 'NIO', locale: 'en-US', activo: true, idioma: 'ni', inicio: 'ni/index.html', zonas: { url: 'ni/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'ni/canasta.html', titulo: '¿Cuánto subió tu compra?', texto: 'Los 53 productos de la canasta básica, mes a mes, y cuánto costaba tu compra hace un año, cinco o diez.', boton: 'Canasta', color: 'sol', dibujo: 'assets/img/ni-canasta.webp', icono: 'assets/img/feria-boton.webp' },
      { url: 'ni/luz.html', titulo: 'Recibo de luz', texto: 'Cuánto vas a pagar según tus kilovatios y qué pasa si te pasás de 150, donde se pierde el subsidio.', boton: 'Luz', color: 'azul', dibujo: 'assets/img/ni-luz.webp', icono: 'assets/img/cr-luz-boton.webp' }] },
    /* locale es-CO: con es-CR los miles salen con espacio, y en Costa Rica los diarios y los bancos usan punto */
    { id: 'cr', nombre: 'Costa Rica', moneda: 'CRC', locale: 'es-CO', activo: true, idioma: 'cr', inicio: 'cr/index.html', zonas: { url: 'cr/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales', enMapa: true }, secciones: [
      { url: 'cr/buses.html', titulo: 'Tarifas de bus', texto: 'Buscá tu ruta y mirá el pasaje, la tarifa de adulto mayor y cuánto gastás por mes, con datos de la Aresep.', boton: 'Buses', color: 'azul', dibujo: 'assets/img/cr-buses.webp', icono: 'assets/img/cr-buses-boton.webp' },
      { url: 'cr/luz.html', titulo: 'Recibo de luz por empresa', texto: 'Cuánto pagás con el ICE, la CNFL y las demás empresas por los mismos kilovatios.', boton: 'Luz', color: 'sol', dibujo: 'assets/img/cr-luz.webp', icono: 'assets/img/cr-luz-boton.webp' }] },
    { id: 'sv', nombre: 'El Salvador', moneda: 'USD', locale: 'es-SV', activo: true, idioma: 'sv', inicio: 'sv/index.html', zonas: { url: 'sv/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'sv/donde-rinde-mas.html', titulo: 'Qué banco paga más por tu dinero', texto: 'Depósitos a plazo y cuentas de ahorro: cuánto ganas en cada banco con tu monto.', boton: 'Tu dinero', color: 'violeta', dibujo: 'assets/img/rinde.webp', icono: 'assets/img/rinde-boton.webp' },
      { url: 'sv/que-banco-cobra-menos.html', titulo: 'Qué banco cobra menos', texto: 'Préstamos y tarjetas: hasta cuánto te puede cobrar cada banco, con las tasas de cada mes.', boton: 'Préstamos', color: 'azul', dibujo: 'assets/img/br-juros.webp', icono: 'assets/img/br-juros-boton.webp' }] },
    { id: 'pr', nombre: 'Puerto Rico', moneda: 'USD', locale: 'es-PR', activo: true, idioma: 'pr', inicio: 'pr/index.html', zonas: { url: 'pr/municipios.html', nombre: 'Municipios', adjetivo: 'municipales', enMapa: true }, secciones: [
      { url: 'pr/gasolina.html', titulo: 'La gasolina, marca por marca', texto: 'Cuánto cobra hoy cada marca y cuánto te ahorras por tanque y por año.', boton: 'Gasolina', color: 'azul', dibujo: 'assets/img/pr-gasolina.webp', icono: 'assets/img/gasolina-boton.webp' },
      { url: 'pr/luz.html', titulo: 'Tu factura de la luz', texto: 'Qué pagas por cada kilovatio y si te convienen las placas solares.', boton: 'Luz', color: 'sol', dibujo: 'assets/img/pr-luz.webp', icono: 'assets/img/cr-luz-boton.webp' }] },
    { id: 'cu', nombre: 'Cuba', moneda: 'CUP', locale: 'es-CU', activo: true, idioma: 'cu', inicio: 'cu/index.html', zonas: { url: 'cu/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales', enMapa: true }, secciones: [
      { url: 'cu/dolar.html', titulo: 'Dólar en Cuba: calle, CADECA y bancos', texto: 'Cada precio del dólar y del euro, dónde te conviene cambiar y cómo viene la tasa oficial.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/cu-dolar.webp', icono: 'assets/img/cu-dolar-boton.webp' },
      { url: 'cu/aduana.html', titulo: '¿Cuánto pago en la Aduana?', texto: 'Arma la lista de tu maleta o tu paquete y mira cuánto se paga, en pesos y en dólares reales.', boton: 'Aduana', color: 'azul', dibujo: 'assets/img/cu-aduana.webp', icono: 'assets/img/cu-aduana-boton.webp' }] },
    { id: 'do', nombre: 'República Dominicana', moneda: 'DOP', locale: 'es-DO', activo: true, idioma: 'do', inicio: 'do/index.html', zonas: { url: 'do/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales', enMapa: true }, secciones: [
      { url: 'do/combustibles.html', titulo: 'Combustibles de la semana', texto: 'El galón de gasolina, gasoil y GLP, lo que gastas al mes y cómo cambió desde 2010.', boton: 'Gasolina', color: 'verde', dibujo: 'assets/img/do-gasolina.webp', icono: 'assets/img/gasolina-boton.webp' },
      { url: 'do/colmado-o-super.html', titulo: '¿Colmado, mercado o súper?', texto: 'Arma tu compra y mira dónde cuesta menos cada cosa, con los precios que publica el MICM.', boton: 'Compra', color: 'sol', dibujo: 'assets/img/do-mercado.webp', icono: 'assets/img/feria-boton.webp' }] },
    { id: 'gt', nombre: 'Guatemala', moneda: 'GTQ', locale: 'es-GT', activo: true, idioma: 'gt', inicio: 'gt/index.html', zonas: { url: 'gt/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'gt/gasolina.html', titulo: 'Gasolina más barata esta semana', texto: 'Las gasolineras más baratas de la capital, el precio de tu municipio y el gas propano, con datos del Ministerio de Energía.', boton: 'Gasolina', color: 'verde', dibujo: 'assets/img/gt-gasolina.webp', icono: 'assets/img/gasolina-boton.webp' },
      { url: 'gt/mercado.html', titulo: '¿Cuánto cuesta el mercado en tu departamento?', texto: 'Arma tu lista y compara cuánto cuesta en los 22 departamentos, con los precios del MAGA.', boton: 'Mercado', color: 'sol', dibujo: 'assets/img/gt-mercado.webp', icono: 'assets/img/feria-boton.webp' }] },
    { id: 'hn', nombre: 'Honduras', moneda: 'HNL', locale: 'es-HN', activo: true, idioma: 'hn', inicio: 'hn/index.html', zonas: { url: 'hn/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales', enMapa: true }, secciones: [
      { url: 'hn/combustibles.html', titulo: 'Combustibles en tu municipio', texto: 'El precio de la súper, la regular y el diésel de esta semana en 325 lugares del país, el año en un gráfico y el chimbo.', boton: 'Combustibles', color: 'verde', dibujo: 'assets/img/hn-gasolina.webp', icono: 'assets/img/gasolina-boton.webp' },
      { url: 'hn/feria-o-super.html', titulo: '¿Feria, mercado o súper?', texto: 'Armá tu compra y mirá dónde cuesta menos cada cosa, con los precios que publica el observatorio de la UNAH.', boton: 'Feria', color: 'sol', dibujo: 'assets/img/hn-feria.webp', icono: 'assets/img/feria-boton.webp' }] },
    { id: 've', nombre: 'Venezuela', moneda: 'VES', locale: 'es-VE', activo: true, idioma: 've', inicio: 've/index.html', zonas: { url: 've/estados.html', nombre: 'Estados', adjetivo: 'estatales', enMapa: true }, secciones: [
      { url: 've/dolar.html', titulo: 'Dólar hoy en Venezuela', texto: 'El del BCV y el paralelo, la brecha, cuál te están cobrando y cuánto valía cualquier día.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/ve-dolar.webp', icono: 'assets/img/ve-dolar-boton.webp' },
      { url: 've/inflacion.html', titulo: '¿Cuánto perdió tu sueldo?', texto: 'Compara tu sueldo con los precios y con el dólar, y mira la inflación mes a mes.', boton: 'Tu sueldo', color: 'sol', dibujo: 'assets/img/sueldo.webp', icono: 'assets/img/sueldo-boton.webp' }] },
    { id: 'bo', nombre: 'Bolivia', moneda: 'BOB', locale: 'es-BO', activo: true, zonas: { url: 'bo/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales' }, secciones: [
      { url: 'bo/dolar.html', titulo: 'Dólar hoy en Bolivia', texto: 'El oficial y el paralelo, cuál te conviene, y cómo cambió desde los Bs 6,96.', boton: 'Dólar', color: 'verde', dibujo: 'assets/img/bo-dolar.webp', icono: 'assets/img/bo-dolar-boton.webp' },
      { url: 'bo/combustibles.html', titulo: 'Cuánto cuesta llenar el tanque', texto: 'Gasolina y diésel: los precios de hoy, tu gasto por mes y cada cambio del diésel.', boton: 'Gasolina', color: 'azul', dibujo: 'assets/img/bo-gasolina.webp', icono: 'assets/img/bo-gasolina-boton.webp' }] },
    /* Con portada propia: tiene su idioma y su página de inicio, y no se mezcla con las calculadoras generales */
    { id: 'br', nombre: 'Brasil', moneda: 'BRL', locale: 'pt-BR', activo: true, idioma: 'pt', portada: 'br/index.html', zonas: { url: 'br/estados.html', nombre: 'Estados', adjetivo: 'estaduais' }, secciones: [
      { url: 'br/juros-dos-bancos.html', titulo: 'Qual banco cobra menos juros', texto: 'Empréstimo pessoal, consignado, carro, imóvel e cartão: quanto cada banco cobra hoje.', boton: 'Juros', color: 'violeta', dibujo: 'assets/img/br-juros.webp', icono: 'assets/img/br-juros-boton.webp' },
      { url: 'br/combustivel.html', titulo: 'Posto mais barato da cidade', texto: 'Gasolina, etanol, diesel e botijão de gás: onde custam menos e qual compensa.', boton: 'Combustível', color: 'azul', dibujo: 'assets/img/br-combustivel.webp', icono: 'assets/img/br-combustivel-boton.webp' }] }
  ];

  const CATEGORIAS = {
    impuestos: { nombre: 'Impuestos', color: '#e8452c' },
    trabajo: { nombre: 'Trabajo y sueldo', color: '#4fc1c6' },
    jubilacion: { nombre: 'Jubilación', color: '#f7e463' },
    dolar: { nombre: 'Dólar y cambio', color: '#a5d6a0' },
    finanzas: { nombre: 'Finanzas personales', color: '#8c9bff' },
    negocios: { nombre: 'Negocios y ventas', color: '#ff9f6b' },
    mercadopago: { nombre: 'Mercado Pago', color: '#7ee0c0' },
    matematica: { nombre: 'Matemática', color: '#b8f28c' },
    salud: { nombre: 'Salud y deporte', color: '#ff8fb8' },
    fechas: { nombre: 'Fechas y tiempo', color: '#9fd8ff' },
    conversiones: { nombre: 'Conversores de unidades', color: '#e2c6ff' },
    hogar: { nombre: 'Hogar y vida diaria', color: '#ffd59a' },
    utiles: { nombre: 'Útiles', color: '#c9d1f5' }
  };

  /* Textos de la interfaz. Los de otros idiomas se cargan aparte (idioma-pt.js, idioma-es-es.js) */
  const ES = {
    locale: 'es-AR', inicio: 'Inicio', pais: 'País', prontito: 'muy pronto', principal: 'Principal',
    menu: z => [['calculadoras.html', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['articulos/index.html', 'Artículos'], ['perfil.html', 'Mi perfil']],
    pie: 'Todacuenta: calculadoras gratuitas para países de habla hispana. Los resultados son estimaciones orientativas:',
    pieFuentes: 'Cada calculadora indica de dónde salen sus cifras y la fecha en que se actualizaron.', piePagina: 'Pie de página',
    pieMenu: [['calculadoras.html', 'Calculadoras por tema'], ['articulos/index.html', 'Artículos y novedades'], ['glosario.html', 'Glosario'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: {
      impuestos: 'para decisiones importantes consultá con un contador o con el organismo oficial',
      trabajo: 'ante un despido o un reclamo consultá con un abogado laboralista o con tu sindicato',
      dolar: 'los precios cambian durante el día, así que confirmalos con tu banco o broker antes de operar',
      finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con tu banco o un asesor',
      mercadopago: 'las comisiones y tasas cambian seguido, así que confirmalas en la app de Mercado Pago',
      negocios: 'para decisiones importantes de tu negocio, apoyate en un contador o asesor',
      salud: 'no reemplazan la consulta con un médico, nutricionista o profesional de la salud',
      hogar: 'para obras o instalaciones, confirmá las cantidades con un profesional o tu proveedor',
      otro: 'verificá los datos antes de tomar decisiones importantes'
    },
    noEsta: 'No encontramos esta calculadora.', actualizados: 'Valores actualizados al', verEn: 'Ver montos en', verEnCampo: 'Ver montos en:',
    comparar: '¿Y si…? Comparar con otro escenario', sinComparar: 'Quitar la comparación', copiar: 'Copiar resultado', copiado: '¡Copiado!', noCopiado: 'No se pudo copiar', reiniciar: 'Volver a los valores iniciales',
    comoSeCalcula: 'Cómo se calcula.', fuentes: 'Fuentes', fuentesOficiales: 'Fuentes oficiales', revision: 'Última revisión', completar: 'Completá los datos para ver el resultado.', revisar: 'Revisá los datos ingresados.',
    escenario: 'Escenario', quitar: 'Quitar', iguales: 'Los dos escenarios dan <strong>el mismo resultado</strong>.',
    diferencia: (l, monto, mas, pct) => `En el escenario B, el resultado (${l}) da <strong>${monto} ${mas ? 'más' : 'menos'}</strong> que en el A${pct}.`,
    dolar: 'Dólar', porDolar: 'por dólar (venta)', cotizacion: 'Cotización', ej: 'ej.',
    calculadoras: n => `${n} calculadora${n > 1 ? 's' : ''}`,
    tablero: 'Tu tablero', segunPerfil: 'Armado según tu perfil', cambiarPerfil: 'Cambiar perfil',
    armarPerfil: '<a href="perfil.html">Armá tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Preguntale a la calculadora', calcular: 'Calcular', buscar: (n, z) => `Buscar entre las ${n} calculadoras generales${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: IMC, indemnización, regla de tres, pintura…',
    zocalo: { hoy: 'Hoy', nombre: 'Noticias y fechas', pausar: 'Pausar', seguir: 'Seguir', hasta: f => `hasta el ${f}`, brecha: p => `El blue está ${p} % arriba del oficial` },
    sinResultados: 'No hay calculadoras con ese nombre. Probá con otra palabra.', mostrando: p => `Mostrando calculadoras para ${p}. Las de finanzas personales sirven en cualquier país.`,
    noEntendi: t => `No entendí bien. Probá nombrando el tema: ${t}…`, teLlevo: 'Te llevo a: ', verZona: n => `Ver las calculadoras de ${n}`,
    ejemplos: ['préstamo de 1 millón en 12 cuotas al 60%', 'ahorro 100 mil por mes durante 5 años al 30%'], temas: 'IVA, sueldo, préstamo, plazo fijo', cadaMes: 'Cada mes',
    perfil: { titulo: 'Mi perfil', bajada: 'Marcá lo que sos y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', vencimientos: 'Tus próximos vencimientos', nota: 'Fechas generales: confirmalas en el organismo oficial.', calcs: 'Tus calculadoras', sinVenc: 'No hay vencimientos para este perfil.', elegi: 'Elegí al menos un perfil arriba.', vacio: 'Todavía no elegiste un perfil.' }
  };

  const guardar = (k, v) => { try { localStorage.setItem('calc:' + k, JSON.stringify(v)); } catch (e) {} };
  const leer = (k, def) => { try { const v = localStorage.getItem('calc:' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const Calc = {
    /* Título y bajada de la portada: van también en el HTML fijo para que se vean antes de cargar el resto */
    BIENVENIDA: `<h1>Calculadoras de impuestos, sueldo, jubilación y finanzas</h1>
          <p class="lead">Cifras oficiales con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    PAISES, CATEGORIAS, textos: { es: ES }, defs: {}, orden: [], paises: {}, esc, guardar, leer,

    pais(id) { return PAISES.find(p => p.id === (id || Calc.paisActual())) || PAISES[0]; },
    idioma() { return Calc.pais().idioma || 'es'; },
    get t() { return Calc.textos[Calc.idioma()] || ES; },
    nombreCat(cat) { return (Calc.t.cats || {})[cat] || (CATEGORIAS[cat] || CATEGORIAS.utiles).nombre; },
    /* Página de inicio propia del país, si tiene */
    inicio() { return Calc.pais().portada || Calc.pais().inicio; },
    clavePerfil() { return Calc.inicio() ? 'perfil:' + Calc.paisActual() : 'perfil'; },
    bienvenida() { return Calc.t.bienvenida || Calc.BIENVENIDA; },

    paisActual() { if (Calc._paisPagina && PAISES.some(p => p.id === Calc._paisPagina && p.portada)) return Calc._paisPagina; const id = leer('pais', 'ar'); return PAISES.some(p => p.id === id && p.activo && !p.portada) ? id : 'ar'; },
    elegirPais(id) { if (!PAISES.some(p => p.id === id && p.portada)) guardar('pais', id); },
    /* Una página propia de un país (ar/…, bo/…) deja elegido ese país */
    fijarPais(id) { Calc._paisPagina = id; Calc.elegirPais(id); },

    /* Datos propios de un país (cifras, vencimientos, perfiles) */
    datosPais(id, datos) { Calc.paises[id] = datos; },

    registrar(def) {
      const clave = def.pais + '/' + def.id;
      def.clave = clave;
      Calc.defs[clave] = def;
      Calc.orden.push(clave);
    },

    /* ---------- Formato de números ---------- */
    fmt(n, f, paisId) {
      if (n == null || (typeof n === 'number' && !isFinite(n))) return '—';
      const p = Calc.pais(paisId);
      if (f === 'texto') return esc(n);
      if (f === 'pct') return n.toLocaleString(p.locale, { maximumFractionDigits: 2 }) + (PEGADO.includes(p.idioma) ? '%' : ' %');
      if (f === 'num') return n.toLocaleString(p.locale, { maximumFractionDigits: Math.abs(n) < 1 && n !== 0 ? 6 : 2 });
      if (f === 'entero') return Math.round(n).toLocaleString(p.locale);
      if (f === 'usd') return 'US$ ' + n.toLocaleString(p.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const dec = Math.abs(n) >= 100000 || p.moneda === 'PYG' ? 0 : 2; // el guaraní no usa centavos
      if (p.id === 'cl') return (Math.round(n) < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CL'); // con toLocaleString queda "$-1.234"
      if (p.id === 'cr') return (n < -0.004 ? '-₡' : '₡') + Math.abs(n).toLocaleString('es-CO', Math.abs(n) >= 1000 || Number.isInteger(n) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      if (p.id === 'gt') return (n < -0.004 ? '-Q' : 'Q') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); // con es-GT queda "Q 1,234.50"
      if (p.id === 'ni') return (n < -0.004 ? '-C$' : 'C$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (p.id === 'cu') return (n < -0.004 ? '-' : '') + Math.abs(n).toLocaleString('en-US', Number.isInteger(+n.toFixed(2)) ? {} : { minimumFractionDigits: dec, maximumFractionDigits: dec }) + ' CUP'; // sin signo $, que en Cuba también se usa para el dólar
      if (p.id === 'co') return (n < -0.004 ? '-$' : '$') + Math.abs(n).toLocaleString('es-CO', { maximumFractionDigits: Math.abs(n) >= 1000 ? 0 : 2 });
      if (p.id === 'hn') return (n < -0.004 ? '-L ' : 'L ') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (p.id === 've') return (n < -0.004 ? '-' : '') + 'Bs. ' + Math.abs(n).toLocaleString('es-VE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      return n.toLocaleString(p.locale, { style: 'currency', currency: p.moneda, minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/^\$-/, '-$');
    },

    /* Acepta "1.500.000", "1500000", "1.500.000,50", "1,5". En México, Perú, Panamá, República Dominicana, Guatemala, Honduras, El Salvador, Cuba y Nicaragua es al revés: "1,500,000.50" */
    leerNumero(s) {
      if (typeof s === 'number') return s;
      s = String(s || '').replace(/[\s$%€₲₡¢]/g, '').replace(/^(US|RD|C(?=\d)|Bs\.?|B\/\.?|Gs?\.?(?=\d)|S\/\.?|R(?=\d)|Q\.?(?=\d)|L\.?(?=\d))/i, '');
      if (!s) return NaN;
      if (['mx', 'pe', 'pa', 'do', 'gt', 'hn', 'sv', 'cu', 'ni', 'pr'].includes(Calc.paisActual())) return parseFloat(s.replace(/,/g, ''));
      /* En Ecuador se escribe de las dos formas: "1.200,50" y "1200.50". Si están los dos signos, el último es el decimal */
      if (Calc.paisActual() === 'ec') { const c = s.lastIndexOf(','), p = s.lastIndexOf('.'); return parseFloat(c >= 0 && p >= 0 ? s.replace(c > p ? /\./g : /,/g, '').replace(',', '.') : /^-?[1-9]\d{0,2}([.,]\d{3})+$/.test(s) ? s.replace(/[.,]/g, '') : s.replace(',', '.')); }
      if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
      else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
      return parseFloat(s);
    },

    /* ---------- Piezas de página ---------- */
    /* Página de texto fijo (privacidad): conserva el contenido y agrega encabezado y pie */
    paginaTexto(raiz = './') {
      const main = document.querySelector('main');
      document.body.innerHTML = Calc.cabecera(raiz) + (main ? main.outerHTML : '') + Calc.pie();
      Calc.conectarPais();
    },
    cabecera(raiz) {
      Calc._raiz = raiz;
      const t = Calc.t, { zonas, destacado, secciones = [] } = Calc.pais();
      const enMenu = [...PAISES].sort((a, b) => b.activo - a.activo); // primero los países activos
      const opciones = enMenu.map(p => `<option value="${p.id}" ${p.id === Calc.paisActual() ? 'selected' : ''} ${p.activo ? '' : 'disabled'}>${p.nombre}${p.activo ? '' : ` (${t.prontito})`}</option>`).join('');
      /* Las secciones grandes, con su dibujo: `boton`, `color` e `icono` en PAISES */
      const botones = (destacado ? `<a class="b-verde" href="${raiz}${destacado.url}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M15.6 8.9c-.5-1.2-1.8-1.9-3.6-1.9-2 0-3.5.9-3.5 2.4 0 3.4 7.2 1.7 7.2 5.1 0 1.6-1.6 2.6-3.7 2.6-1.9 0-3.3-.8-3.8-2.1M12 5v14" fill="none" stroke="#14713d" stroke-width="2" stroke-linecap="round"/></svg>${destacado.nombre}</a>` : '') + secciones.filter(s => s.boton).map(s => `<a class="b-${s.color}" href="${raiz}${s.url}"><img src="${raiz}${s.icono}" alt="" width="42" height="33">${s.boton}</a>`).join('');
      return `<header class="cabecera"><div class="envoltura">
        <a class="marca" href="${raiz}${Calc.inicio() || 'index.html'}"><i><b></b><b></b><b></b><b></b></i>Todacuenta</a>
        <nav class="nav" aria-label="${t.principal}">
          ${t.menu(zonas).map(([u, n]) => `<a href="${raiz}${u}">${n}</a>`).join('\n          ')}
        </nav>
        <label class="pais-btn"><span class="aviso">${t.pais}</span>
          <select id="pais-cab" aria-label="${t.pais}" style="min-height:40px;width:auto">${opciones}</select></label>
        ${botones ? `<nav class="botones" aria-label="Secciones">${botones}</nav>` : ''}
      </div></header>`;
    },
    pie(cat) {
      const t = Calc.t, bo = Calc.paisActual() === 'bo';
      const consejo = (t === ES && cat === 'jubilacion' ? (bo ? 'para iniciar un trámite consultá con la Gestora Pública o con un especialista en pensiones' : 'para iniciar un trámite consultá con ANSES o con un especialista previsional') : t.consejos[cat]) || t.consejos.otro;
      return `<footer class="pie"><div class="envoltura">
        <p>${t.pie} ${consejo}.</p>
        <p class="aviso">${t.pieFuentes}</p>
        <nav class="pie-nav" aria-label="${t.piePagina}">${t.pieMenu.map(([u, n]) => `<a href="${Calc._raiz || './'}${u}">${n}</a>`).join('')}</nav>
      </div></footer>`;
    },
    conectarPais() {
      const s = document.getElementById('pais-cab');
      if (s) s.addEventListener('change', () => {
        const propia = Calc.pais(s.value).portada;
        Calc.elegirPais(s.value);
        if (propia) { location.href = (Calc._raiz || './') + propia; return; }
        if (Calc._paisPagina && Calc._paisPagina !== s.value) location.href = (Calc._raiz || './') + (Calc.pais(s.value).inicio || 'index.html');
        else location.reload();
      });
    },
    url(clave, raiz) { return raiz + clave + '.html'; },

    /* ---------- Cotización del dólar ----------
       Cada país la define en sus datos: dolar = { url, local, tipos: [[casa, nombre]], ejemplo } */
    _dolar: null,
    claveDolar(paisId) { return paisId === 'ar' ? 'dolar' : 'dolar:' + paisId; },
    cargarDolar(paisId) {
      if (Calc._dolar) return Calc._dolar;
      if (!Calc.paises[paisId].dolar.url) return Promise.resolve(null); // sin fuente abierta: la cotización se escribe a mano
      const cache = leer(Calc.claveDolar(paisId), null);
      if (cache && Date.now() - cache.t < (Calc.paises[paisId].dolar.horas || 1) * 3600e3) return (Calc._dolar = Promise.resolve(cache.v));
      Calc._dolar = fetch(Calc.paises[paisId].dolar.url)
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(lista => {
          const v = {};
          lista.forEach(d => { const casa = d && (d.casa || (d.promedio && d.fuente) || d.moeda || d.moneda), venta = d && (d.venta || d.venda || d.promedio); // en Venezuela hay un solo precio, el promedio
            if (casa && venta) v[casa] = { venta: +venta, compra: +d.compra || undefined, fecha: d.fechaActualizacion || d.dataAtualizacao }; });
          guardar(Calc.claveDolar(paisId), { t: Date.now(), v });
          return v;
        })
        .catch(() => null);
      return Calc._dolar;
    },

    /* Portada: carga solo los archivos del país elegido (y los generales), en orden, y después la arma */
    abrirPortada(porPais, generales) {
      if (Calc.inicio()) { location.replace('./' + Calc.inicio()); return; }
      const archivos = (porPais[Calc.paisActual()] || porPais.ar).concat(generales);
      archivos.forEach((f, i) => {
        const s = document.createElement('script');
        s.src = './assets/js/' + f;
        s.async = false;
        if (i === archivos.length - 1) s.onload = () => Calc.portada();
        document.head.appendChild(s);
      });
    },

    /* ---------- Página de una calculadora ---------- */
    montar() {
      const body = document.body;
      const clave = body.dataset.calc, raiz = body.dataset.raiz || './';
      const def = Calc.defs[clave];
      if (!def) { body.innerHTML = `<p>${Calc.t.noEsta}</p>`; return; }
      if (def.pais !== 'general') Calc.fijarPais(def.pais);
      const T = Calc.t, inicio = Calc.inicio() || 'index.html';
      const paisId = def.pais === 'general' ? Calc.paisActual() : def.pais;
      const pais = Calc.pais(paisId);
      const cat = CATEGORIAS[def.cat] || CATEGORIAS.utiles;
      const datosPais = Calc.paises[paisId] || {};
      const dolar = datosPais.dolar;
      const conDolar = !!dolar && def.campos.some(c => c.tipo === 'dinero');
      const claveValores = 'valores:' + (def.pais === 'general' && paisId !== 'ar' ? paisId + ':' : '') + clave;

      /* Las calculadoras generales abren con montos en pesos argentinos: cada país los lleva a su escala */
      const propios = (def.pais === 'general' && (datosPais.valoresGenerales || {})[clave]) || {};
      const escala = (def.pais === 'general' && datosPais.escalaMontos) || 1;
      const vivos = {}; // campos con `vivo`: su valor inicial es el precio del dólar de hoy
      const porDefecto = () => Object.fromEntries(def.campos.map(c => [c.id, vivos[c.id] || (propios[c.id] != null ? propios[c.id] : c.tipo === 'dinero' && typeof c.valor === 'number' ? Math.round(c.valor * escala * 100) / 100 : c.valor)]));
      let escenarios = [Object.assign(porDefecto(), leer(claveValores, {}))];
      try {
        const pre = JSON.parse(sessionStorage.getItem('calc:prellenar') || 'null');
        if (pre && pre.clave === clave) { Object.assign(escenarios[0], pre.valores); sessionStorage.removeItem('calc:prellenar'); }
      } catch (e) {}
      let vista = 'local', cotizaciones = null, dolarManual = null;

      const fuente = def.fuentes || [];
      const fecha = def.actualizado ? new Date(def.actualizado + 'T12:00:00').toLocaleDateString(T.locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '';

      const guiaFija = document.getElementById('guia');
      const relacionadas = (document.getElementById('relacionadas') || { outerHTML: '' }).outerHTML;
      /* Las guías de las calculadoras generales tienen sus ejemplos en pesos argentinos */
      const enPesos = def.pais === 'general' && paisId !== 'ar' && guiaFija && /(^|[^S])\$ ?\d/.test(guiaFija.textContent);
      const video = (document.getElementById('video') || { outerHTML: '' }).outerHTML;
      const guia = guiaFija ? (enPesos ? '<p class="aviso">Los ejemplos de abajo están en pesos argentinos. Las cuentas son las mismas en cualquier moneda.</p>' : '') + guiaFija.outerHTML : '';
      body.innerHTML = Calc.cabecera(raiz) + `
      <main class="envoltura">
        <section class="calc-cab${def.dibujo ? ' ch-cab' : ''}">${def.dibujo ? `<img src="${raiz}${def.dibujo[0]}" alt="${def.dibujo[1]}" width="900" height="637">` : ''}
          <div class="migas"><a href="${raiz}${inicio}">${T.inicio}</a> › ${def.provincia ? `<a href="${raiz}${pais.zonas.url}">${pais.zonas.nombre}</a> › <a href="${raiz}${def.pais}/${def.provincia.id}/index.html">${def.provincia.nombre}</a>` : `<a href="${raiz}${inicio}#cat-${def.cat}">${Calc.nombreCat(def.cat)}</a>` + (def.pais === 'general' || pais.portada ? '' : ' › ' + pais.nombre)}</div>
          <h1>${def.titulo}</h1>
          <p>${def.desc}</p>
          ${fecha ? `<div class="sello">${T.actualizados} ${fecha}</div>` : ''}
        </section>
        ${conDolar ? `<div class="moneda-ver" id="ver-moneda" role="group" aria-label="${T.verEn}"></div>` : ''}
        <div class="escenarios" id="escenarios" style="margin-top:12px"></div>
        <div id="diferencia"></div>
        <div class="acciones">
          <button type="button" id="comparar">${T.comparar}</button>
          <button type="button" class="sec" id="copiar">${T.copiar}</button>
          <button type="button" class="sec" id="reiniciar">${T.reiniciar}</button>
        </div>
        ${def.ayuda ? `<section class="fuente"><strong>${T.comoSeCalcula}</strong> ${def.ayuda}</section>` : ''}
        ${fuente.length ? `<section class="fuente"><strong>${def.fuentesTitulo || (def.provincia ? T.fuentes : T.fuentesOficiales)}:</strong> ${fuente.map(f => `<a href="${f.url}" rel="noopener" target="_blank">${f.t}</a>`).join(' · ')}${fecha ? `. ${T.revision}: ${fecha}.` : ''}</section>` : ''}
        ${video}
        ${guia}
        ${relacionadas}
      </main>` + Calc.pie(def.cat);
      Calc.conectarPais();

      const cont = document.getElementById('escenarios');
      const $ = id => document.getElementById(id);

      const convertir = (n) => {
        if (vista === 'local') return { n, f: 'dinero' };
        const tasa = vista === 'manual' ? dolarManual : (cotizaciones && cotizaciones[vista] && cotizaciones[vista].venta);
        if (!tasa) return { n, f: 'dinero' };
        return { n: n / tasa, f: 'usd' };
      };
      const mostrar = (v, f) => {
        if (f === 'dinero') { const c = convertir(v); return Calc.fmt(c.n, c.f, paisId); }
        return Calc.fmt(v, f, paisId);
      };

      function campoHTML(c, i, valores) {
        const id = `e${i}-${c.id}`, v = valores[c.id];
        let control;
        if (c.tipo === 'opciones' && c.opciones.length <= 4) {
          control = `<div class="segmentos" role="group" aria-label="${c.label}">${c.opciones.map(([val, txt]) =>
            `<button type="button" data-campo="${c.id}" data-valor="${esc(val)}" aria-pressed="${String(val) === String(v)}">${txt}</button>`).join('')}</div>`;
        } else if (c.tipo === 'opciones') {
          control = `<select id="${id}" data-campo="${c.id}">${c.opciones.map(([val, txt]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${txt}</option>`).join('')}</select>`;
        } else if (c.tipo === 'fecha' || c.tipo === 'hora') {
          control = `<input id="${id}" type="${c.tipo === 'fecha' ? 'date' : 'time'}" data-campo="${c.id}" value="${esc(v || '')}">`;
        } else if (c.tipo === 'texto') {
          control = `<input id="${id}" type="text" autocomplete="off" data-campo="${c.id}" value="${esc(v ?? '')}" placeholder="${c.ph || ''}">`;
        } else {
          const mostrarV = c.tipo === 'dinero' && typeof v === 'number' ? v.toLocaleString(pais.locale, { maximumFractionDigits: 2 }) : c.vivo && typeof v === 'number' ? v.toLocaleString(pais.locale, { useGrouping: false }) : (v ?? '');
          control = `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" data-campo="${c.id}" value="${esc(mostrarV)}" placeholder="${c.ph || ''}">`;
        }
        const etiqueta = c.tipo === 'opciones' && c.opciones.length <= 4 ? `<label>${c.label}</label>` : `<label for="${id}">${c.label}${c.tipo === 'dinero' ? ` (${pais.moneda})` : c.tipo === 'pct' ? ' (%)' : c.u ? ` (${c.u})` : ''}</label>`;
        return `<div class="campo" data-de="${c.id}"${c.cuando && !c.cuando(valoresNum(valores)) ? ' hidden' : ''}>${etiqueta}${control}${c.nota ? `<small>${c.nota}</small>` : ''}</div>`;
      }

      function valoresNum(valores) {
        const out = {};
        def.campos.forEach(c => {
          const v = valores[c.id];
          if (c.tipo === 'opciones') { const o = c.opciones.find(([val]) => String(val) === String(v)); out[c.id] = o ? o[0] : c.opciones[0][0]; }
          else if (/^(fecha|hora|texto)$/.test(c.tipo)) out[c.id] = v == null ? '' : String(v);
          else out[c.id] = Calc.leerNumero(v);
        });
        return out;
      }

      /* Comparación con las demás provincias: barras ordenadas, la actual resaltada */
      let rankingAbierto = false;
      function rankingHTML(k) {
        const filas = k.filas.slice().sort((a, b) => b.v - a.v), max = filas[0] ? filas[0].v : 0;
        return `<details class="comparar" ${rankingAbierto ? 'open' : ''}><summary>${k.titulo}</summary><ol class="ranking">${filas.map(x =>
          `<li class="${x.id === k.actual ? 'yo' : ''}">${x.url ? `<a href="${raiz}${x.url}">${x.l}</a>` : `<em>${x.l}</em>`}<i><b style="width:${max ? (x.v / max * 100).toFixed(1) : 0}%"></b></i><span>${mostrar(x.v, k.f || 'dinero')}</span></li>`).join('')}</ol>${k.nota ? `<p class="aviso">${k.nota}</p>` : ''}</details>`;
      }

      function resultadoHTML(res) {
        if (!res || res.error) return `<div class="resultado"><p style="margin:0">${res ? res.error : T.completar}</p></div>`;
        const p = res.principal;
        const u = r => r.u ? ' ' + r.u : '';
        let h = `<div class="resultado" aria-live="polite"><div class="principal-l">${p.l}</div><div class="principal">${mostrar(p.v, p.f || 'dinero')}${u(p)}</div>`;
        if (res.filas) h += `<ul class="filas">${res.filas.map(r => `<li><span>${r.l}</span><span${r.f === 'texto' ? '' : ' class="num"'}>${mostrar(r.v, r.f || 'dinero')}${u(r)}</span></li>`).join('')}</ul>`;
        if (res.barra) {
          const tot = res.barra.reduce((a, b) => a + Math.max(0, b.v), 0) || 1;
          h += `<div class="barra">${res.barra.map(b => `<i style="width:${(Math.max(0, b.v) / tot * 100).toFixed(2)}%;background:${b.c}"></i>`).join('')}</div>
                <div class="leyenda">${res.barra.map(b => `<span><b style="background:${b.c}"></b>${b.l} ${(Math.max(0, b.v) / tot * 100).toFixed(0)}%</span>`).join('')}</div>`;
        }
        h += `</div>`;
        if (res.ranking) h += rankingHTML(res.ranking);
        if (res.html) h += res.html;
        if (res.explicacion && res.explicacion.length) h += `<div class="explicacion">${res.explicacion.map(t => `<p>${t}</p>`).join('')}</div>`;
        return h;
      }

      const calcular = (i) => {
        try { return def.calcular(valoresNum(escenarios[i]), { pais: paisId, fmt: mostrar, datos: Calc.paises[paisId] }); }
        catch (e) { console.error(e); return { error: T.revisar }; }
      };

      function pintarResultado(i) {
        const r = calcular(i);
        const caja = $('res-' + i);
        if (caja) caja.innerHTML = resultadoHTML(r);
        return r;
      }

      function pintarDiferencia() {
        const caja = $('diferencia');
        if (escenarios.length < 2) { caja.innerHTML = ''; return; }
        const a = calcular(0), b = calcular(1);
        if (!a || !b || a.error || b.error || typeof a.principal.v !== 'number' || typeof b.principal.v !== 'number') { caja.innerHTML = ''; return; }
        const d = b.principal.v - a.principal.v;
        const f = a.principal.f || 'dinero';
        const pct = a.principal.v ? (d / Math.abs(a.principal.v)) * 100 : null;
        const variacion = pct != null && f !== 'pct' ? ` (${d > 0 ? '+' : '−'}${Math.abs(pct).toLocaleString(T.locale, { maximumFractionDigits: 1 })}${PEGADO.includes(pais.idioma) ? '' : ' '}%)` : '';
        caja.innerHTML = `<div class="diferencia">${d === 0 ? T.iguales : T.diferencia(a.principal.l.replace(/ ·.*/, ''), mostrar(Math.abs(d), f) + (a.principal.u ? ' ' + a.principal.u : ''), d > 0, variacion)}</div>`;
      }

      function pintar() {
        cont.innerHTML = escenarios.map((vals, i) => `
          <section class="escenario" data-i="${i}" aria-label="${T.escenario} ${'AB'[i]}">
            ${escenarios.length > 1 ? `<header><h2>${T.escenario} ${'AB'[i]}</h2>${i ? `<button type="button" class="sec" data-quitar="${i}">${T.quitar}</button>` : ''}</header>` : ''}
            <form class="campos" onsubmit="return false">${def.campos.map(c => campoHTML(c, i, vals)).join('')}</form>
            <div id="res-${i}"></div>
          </section>`).join('');
        escenarios.forEach((_, i) => pintarResultado(i));
        pintarDiferencia();
        $('comparar').textContent = escenarios.length > 1 ? T.sinComparar : T.comparar;
      }

      /* Campos que solo aparecen según lo elegido en otro: cuando(valores) */
      function verCampos(i) {
        const v = valoresNum(escenarios[i]);
        def.campos.filter(c => c.cuando).forEach(c => { cont.querySelector(`[data-i="${i}"] [data-de="${c.id}"]`).hidden = !c.cuando(v); });
      }

      function actualizar(i) {
        if (i === 0) guardar(claveValores, Object.fromEntries(Object.entries(escenarios[0]).filter(([k, x]) => !def.campos.some(c => c.id === k && c.vivo && x === (vivos[k] || c.valor)))));
        verCampos(i);
        pintarResultado(i);
        pintarDiferencia();
      }

      cont.addEventListener('input', e => {
        const t = e.target, i = +t.closest('.escenario').dataset.i;
        if (!t.dataset.campo) return;
        escenarios[i][t.dataset.campo] = t.value;
        actualizar(i);
      });
      cont.addEventListener('change', e => {
        const t = e.target;
        if (t.tagName === 'SELECT' && t.dataset.campo) {
          const i = +t.closest('.escenario').dataset.i;
          escenarios[i][t.dataset.campo] = t.value; actualizar(i);
        }
      });
      cont.addEventListener('toggle', e => { if (e.target.classList.contains('comparar')) rankingAbierto = e.target.open; }, true);
      cont.addEventListener('focusout', e => {
        const t = e.target, c = def.campos.find(x => x.id === t.dataset.campo);
        if (c && c.tipo === 'dinero') { const n = Calc.leerNumero(t.value); if (isFinite(n)) t.value = n.toLocaleString(pais.locale, { maximumFractionDigits: 2 }); }
      });
      cont.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.quitar) { escenarios.splice(+b.dataset.quitar, 1); pintar(); return; }
        if (b.dataset.campo) {
          const i = +b.closest('.escenario').dataset.i;
          escenarios[i][b.dataset.campo] = b.dataset.valor;
          b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
          actualizar(i);
        }
      });
      $('comparar').addEventListener('click', () => {
        if (escenarios.length > 1) escenarios = [escenarios[0]];
        else escenarios.push(Object.assign({}, escenarios[0]));
        pintar();
        if (escenarios.length > 1) cont.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      $('reiniciar').addEventListener('click', () => { escenarios = [porDefecto()]; guardar(claveValores, {}); pintar(); });
      $('copiar').addEventListener('click', async () => {
        const r = calcular(0); if (!r || r.error) return;
        const txt = [def.titulo, r.principal.l + ': ' + mostrar(r.principal.v, r.principal.f || 'dinero')]
          .concat((r.filas || []).map(f => f.l + ': ' + mostrar(f.v, f.f || 'dinero') + (f.u ? ' ' + f.u : ''))).join('\n')
          .replace(/&nbsp;/g, ' ');
        try { await navigator.clipboard.writeText(txt); $('copiar').textContent = T.copiado; }
        catch (e) { $('copiar').textContent = T.noCopiado; }
        setTimeout(() => { $('copiar').textContent = T.copiar; }, 2000);
      });

      /* Ver en dólares */
      if (conDolar) {
        const caja = $('ver-moneda');
        const pintarMoneda = () => {
          const ops = [['local', dolar.local]];
          if (cotizaciones) dolar.tipos.forEach(([k, t]) => { if (cotizaciones[k]) ops.push([k, t]); });
          else ops.push(['manual', T.dolar]);
          caja.innerHTML = `<span>${T.verEnCampo}</span>${ops.map(([k, t]) => `<button type="button" data-vista="${k}" aria-pressed="${vista === k}">${t}</button>`).join('')}
            ${vista !== 'local' && cotizaciones && cotizaciones[vista] ? `<span>a ${Calc.fmt(cotizaciones[vista].venta, 'dinero', paisId)} ${T.porDolar}</span>` : ''}
            ${vista === 'manual' ? `<label style="display:flex;gap:6px;align-items:center">${T.cotizacion} <input id="dolar-manual" type="text" inputmode="decimal" style="width:130px;min-height:36px" value="${dolarManual ? dolarManual.toLocaleString(pais.locale) : ''}" placeholder="${T.ej} ${dolar.ejemplo}"></label>` : ''}`;
        };
        caja.addEventListener('click', e => {
          const b = e.target.closest('button[data-vista]'); if (!b) return;
          vista = b.dataset.vista; pintarMoneda(); escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia();
        });
        caja.addEventListener('input', e => {
          if (e.target.id !== 'dolar-manual') return;
          dolarManual = Calc.leerNumero(e.target.value) || null;
          escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia();
        });
        pintarMoneda();
        Calc.cargarDolar(paisId).then(c => { if (c && Object.keys(c).length) { cotizaciones = c; pintarMoneda(); escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia(); } });
      }

      pintar();
      if (def.campos.some(c => c.vivo)) Calc.cargarDolar(paisId).then(q => {
        def.campos.filter(c => c.vivo && q && q[c.vivo]).forEach(c => {
          const hoy = vivos[c.id] = Math.round(q[c.vivo].venta * 100) / 100;
          escenarios.forEach((e, i) => { if (e[c.id] !== c.valor) return; e[c.id] = hoy; const x = document.getElementById(`e${i}-${c.id}`); if (x) x.value = hoy.toLocaleString(pais.locale, { useGrouping: false }); pintarResultado(i); });
        });
        pintarDiferencia();
      });
      /* Datos en vivo: la calculadora los trae y después se vuelve a pintar el resultado */
      if (def.cargar) def.cargar().then(() => { escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia(); });
    },

    /* ---------- "Preguntale a la calculadora" ---------- */
    analizarTexto(texto) {
      const t = ' ' + texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' ';
      const palabras = { un: 1, una: 1, uno: 1, um: 1, uma: 1, dos: 2, dois: 2, duas: 2, tres: 3, cuatro: 4, quatro: 4, cinco: 5, seis: 6 };
      const h = { texto: t, montos: [], pct: null, meses: null, anios: null, dias: null, hijos: 0, conyuge: /casad|conyuge|conjuge|espos[ao]|pareja/.test(t) };
      const re = /(\d[\d.,]*)\s*(milhoes|milhao|millones|millon|palos?|mill|m(?![a-z])|mil|lucas?|k(?![a-z]))?\s*(%|por ?ciento|por ?cento|cuotas?|parcelas?|vezes|meses|mes(?![a-z])|anos?|dias?|horas?|hij[oa]s?|filh[oa]s?|dependentes?)?/g;
      let m;
      while ((m = re.exec(t))) {
        let n = Calc.leerNumero(m[1]);
        if (!isFinite(n)) continue;
        const suf = m[2] || '', unidad = m[3] || '';
        if (/^(milhoes|milhao|millones|millon|palos?|mill|m)$/.test(suf)) n *= 1e6;
        else if (/^(mil|lucas?|k)$/.test(suf)) n *= 1e3;
        if (/%|ciento|cento/.test(unidad)) h.pct = n;
        else if (/cuota|parcela|vezes|mes/.test(unidad)) h.meses = n;
        else if (/ano/.test(unidad)) h.anios = n;
        else if (/dia/.test(unidad)) h.dias = n;
        else if (/hora/.test(unidad)) h.horas = n;
        else if (/hij|filh|depend/.test(unidad)) h.hijos = n;
        else h.montos.push(n);
        if (m[0].length === 0) re.lastIndex++;
      }
      const hp = t.match(/\b(un|una|dos|um|uma|dois|duas|tres|cuatro|quatro|cinco|seis)\s+(?:hij|filh|depend)/);
      if (hp) h.hijos = palabras[hp[1]];
      if (/por mes|mensual|mensal|al mes|ao mes|x mes/.test(t)) h.mensual = true;
      return h;
    },
    interpretar(texto) {
      const h = Calc.analizarTexto(texto);
      const pais = Calc.paisActual();
      const candidatas = Calc.orden.map(k => Calc.defs[k])
        .filter(d => (d.pais === pais || (d.pais === 'general' && !Calc.pais().portada)) && d.claves && d.claves.some(r => r.test(h.texto)));
      if (!candidatas.length) return null;
      const d = candidatas.sort((a, b) => (b.prioridad || 0) - (a.prioridad || 0))[0];
      const valores = d.desdeTexto ? d.desdeTexto(h) : {};
      Object.keys(valores).forEach(k => valores[k] == null && delete valores[k]);
      return { def: d, valores };
    },

    /* ---------- Franja de noticias de la portada ----------
       Junta el dólar del momento, los avisos del país (datos.avisos), los próximos vencimientos y las noticias y
       artículos que el generador deja en #zocalo. Lo que tiene fecha se va solo: noticias a los 30 días, avisos al pasar. */
    zocalo(raiz, fijas) {
      const paisId = Calc.paisActual(), datos = Calc.paises[paisId] || {}, T = Calc.t.zocalo, caja = document.getElementById('zocalo');
      const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      const dia = f => f.toLocaleDateString(Calc.t.locale, { day: 'numeric', month: 'long' });
      const vencen = [...new Map(Calc.proximosVencimientos(paisId, Object.keys(datos.perfiles || {})).filter(v => v.fecha && v.fecha - hoy <= 31 * 864e5).map(v => [v.titulo, v])).values()];
      const fechas = [...(datos.avisos ? datos.avisos(hoy) : []), ...vencen.slice(0, 4).map(v => ({ texto: `${v.titulo}: ${T.hasta(dia(v.fecha))}`, url: (Calc.inicio() ? paisId + '/' : '') + 'perfil.html' }))]
        .map(a => `<a href="${raiz}${a.url}">${a.texto}</a>`);
      const noticias = fijas.filter(a => !a.dataset.fecha || hoy - new Date(a.dataset.fecha + 'T00:00') <= 30 * 864e5).map(a => a.outerHTML);
      const pintar = c => {
        const dolar = c ? datos.dolar.tipos.filter(([k]) => c[k]).map(([k, n]) => `${n}: <strong>${Calc.fmt(c[k].venta, 'dinero', paisId)}</strong>`) : [];
        const calle = c && (c.blue || c.paralelo);
        if (calle && c.oficial && calle.venta > c.oficial.venta) dolar.push(T.brecha(((calle.venta / c.oficial.venta - 1) * 100).toLocaleString(Calc.t.locale, { maximumFractionDigits: 1 })));
        const precios = dolar.map(t => Calc.pais().destacado ? `<a href="${raiz}${Calc.pais().destacado.url}">${t}</a>` : `<span>${t}</span>`);
        /* Mezcla los tres grupos para que no pasen todos los precios juntos */
        const items = [];
        for (let i = 0; i < Math.max(precios.length, fechas.length, noticias.length); i++) items.push(...[precios[i], noticias[i], fechas[i]].filter(Boolean));
        caja.hidden = items.length < 3;
        if (caja.hidden) return;
        const lista = items.map(t => `<li>${t}</li>`).join('');
        caja.innerHTML = `<b>${T.hoy}</b><div class="zocalo-vista"><div class="zocalo-cinta"><ul>${lista}</ul></div></div><button type="button" aria-label="${caja.classList.contains('quieta') ? T.seguir : T.pausar}"></button>`;
        const cinta = caja.querySelector('.zocalo-cinta'), boton = caja.querySelector('button');
        /* Copias suficientes para que nunca quede un hueco, aunque haya pocas noticias o la pantalla sea ancha */
        const ancho = cinta.firstChild.offsetWidth;
        cinta.insertAdjacentHTML('beforeend', `<ul aria-hidden="true" inert>${lista}</ul>`.repeat(Math.ceil(Math.max(screen.width, innerWidth) / ancho)));
        cinta.style.setProperty('--paso', -ancho + 'px');
        /* Juan pidió que se mueva siempre. Si el sistema tiene las animaciones apagadas, va más lento, y el botón la frena */
        cinta.style.animationDuration = Math.round(ancho / (matchMedia('(prefers-reduced-motion: reduce)').matches ? 30 : 55)) + 's';
        boton.addEventListener('click', () => boton.setAttribute('aria-label', caja.classList.toggle('quieta') ? T.seguir : T.pausar));
      };
      pintar(null);
      if (datos.dolar) Calc.cargarDolar(paisId).then(c => { if (c) pintar(c); });
    },

    /* ---------- Portada ---------- */
    /* Encabezado de cada desplegable: lo usan la portada y el HTML fijo del generador */
    tituloGrupo(cat, n) {
      return `<summary><i style="background:${CATEGORIAS[cat].color}"></i><h2>${Calc.nombreCat(cat)}</h2><small>${Calc.t.calculadoras(n)}</small></summary>`;
    },
    portada() {
      const raiz = document.body.dataset.raiz || './', T = Calc.t;
      const paisId = Calc.paisActual(), pais = Calc.pais(paisId);
      const perfil = leer(Calc.clavePerfil(), []);
      const datos = Calc.paises[paisId] || {};
      const visibles = Calc.orden.map(k => Calc.defs[k]).filter(d => (d.pais === paisId || (d.pais === 'general' && !pais.portada)) && !d.provincia);
      const provinciales = Calc.orden.filter(k => Calc.defs[k].provincia && Calc.defs[k].pais === paisId).length;
      const tarjeta = (d, conChip) => {
        const c = CATEGORIAS[d.cat] || CATEGORIAS.utiles;
        return `<a class="tarjeta" href="${Calc.url(d.clave, raiz)}">${conChip ? `<span class="chip" style="background:${c.color}">${Calc.nombreCat(d.cat)}</span>` : ''}<h3>${d.titulo}</h3><p>${d.corto || d.desc}</p></a>`;
      };
      const grupos = Object.keys(CATEGORIAS).map(cat => {
        const ds = visibles.filter(d => d.cat === cat);
        return ds.length ? `<details class="grupo" id="cat-${cat}">${Calc.tituloGrupo(cat, ds.length)}<div class="tarjetas">${ds.map(d => tarjeta(d)).join('')}</div></details>` : '';
      }).join('');

      let tablero = '';
      if (perfil.length && datos.perfiles) {
        const claves = [...new Set(perfil.flatMap(p => (datos.perfiles[p] || {}).calcs || []))].filter(k => Calc.defs[k]);
        const venc = Calc.proximosVencimientos(paisId, perfil).slice(0, 3);
        tablero = `<section class="seccion" style="padding-bottom:0"><div class="envoltura">
          <h2>${T.tablero}</h2>
          <p class="aviso">${T.segunPerfil}: ${perfil.map(p => (datos.perfiles[p] || {}).nombre || p).join(', ')}. <a href="perfil.html">${T.cambiarPerfil}</a></p>
          ${venc.length ? `<ul class="vencimientos" style="margin-bottom:16px">${venc.map(Calc.vencimientoHTML).join('')}</ul>` : ''}
          <div class="tarjetas">${claves.map(k => tarjeta(Calc.defs[k], true)).join('')}</div>
        </div></section>`;
      }

      const accesos = [...(pais.destacado ? [{ ...pais.destacado, vivo: true }] : []), ...(pais.secciones || [])]
        .map(s => `<a class="tarjeta${s.dibujo ? ' con-dibujo' : ''}" href="${raiz}${s.url}">${s.dibujo ? `<img src="${raiz}${s.dibujo}" alt="" width="160" height="113">` : ''}<h2>${s.titulo}</h2><p${s.vivo ? ' id="destacado-vivo"' : ''}>${s.texto}</p></a>`).join('');
      const articulos = (document.getElementById('articulos') || { outerHTML: '' }).outerHTML;

      const fijas = paisId === 'ar' ? [...document.querySelectorAll('#zocalo a')] : [];
      const mapa = (Calc.seccionMapa || {})[paisId], zonas = (Calc.zonas || {})[paisId];
      const ejemplos = datos.ejemplos || T.ejemplos;
      document.body.innerHTML = Calc.cabecera(raiz) + `<main>
      <section class="portada"><div class="envoltura">
        <div>
          ${Calc.bienvenida()}
          ${perfil.length ? '' : `<p>${T.armarPerfil}</p>`}
        </div>
        <div class="preguntar">
          <label for="pregunta">${T.preguntale}</label>
          <form id="form-pregunta"><input id="pregunta" type="search" placeholder="${T.Ej || 'Ej.'}: ${esc(ejemplos[0])}" autocomplete="off"><button type="submit">${T.calcular}</button></form>
          <div class="respuesta" id="respuesta" role="status"></div>
          <div class="ej">${ejemplos.map(e => `<button type="button" data-ej="${esc(e)}">${esc(e)}</button>`).join('')}</div>
        </div>
      </div></section>
      ${tablero}
      ${accesos ? `<section class="seccion accesos"><div class="envoltura tarjetas">${accesos}</div></section>` : ''}
      <section class="zocalo" id="zocalo" aria-label="${T.zocalo.nombre}" hidden></section>
      <section class="seccion" id="todas"><div class="envoltura">
        <div class="filtro"><label for="filtro">${T.buscar(visibles.length, provinciales ? `${provinciales} ${pais.zonas.adjetivo}` : '')}</label><input id="filtro" type="search" placeholder="${T.buscarEj}" autocomplete="off"></div>
        <p class="aviso" id="res-prov" hidden></p>
        <div id="grupos" class="grupos">${grupos}</div><p id="sin-res" class="aviso" hidden>${T.sinResultados}</p>
        <p class="aviso">${T.mostrando(pais.nombre)}</p>
      </div></section>
      ${mapa ? mapa.html(raiz) : ''}
      ${articulos}</main>` + Calc.pie();
      Calc.conectarPais();
      Calc.zocalo(raiz, fijas);
      /* El listado se arma recién acá: si la dirección trae #todas o #cat-…, hay que ir a mano */
      const destino = location.hash && document.getElementById(location.hash.slice(1));
      if (destino) { if (destino.matches('details')) destino.open = true; destino.scrollIntoView(); }
      if (mapa) mapa.montar(raiz);
      if (pais.destacado) Calc.cargarDolar(paisId).then(c => { if (c) document.getElementById('destacado-vivo').innerHTML = datos.dolar.tipos.filter(([k]) => c[k]).map(([k, n]) => `${n}: <strong>${Calc.fmt(c[k].venta, 'dinero', paisId)}</strong>`).join(' · ') || pais.destacado.texto; });

      const responder = (texto) => {
        const r = Calc.interpretar(texto), out = document.getElementById('respuesta');
        if (!r) { out.textContent = T.noEntendi(datos.temas || T.temas); return; }
        out.textContent = T.teLlevo + r.def.titulo + '…';
        try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: r.def.clave, valores: r.valores })); } catch (e) {}
        location.href = Calc.url(r.def.clave, raiz);
      };
      const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      document.getElementById('filtro').addEventListener('input', e => {
        const q = normal(e.target.value.trim());
        let total = 0;
        document.querySelectorAll('#grupos .grupo').forEach(g => {
          let n = 0;
          g.querySelectorAll('.tarjeta').forEach(t => { const ok = !q || normal(t.textContent).includes(q); t.hidden = !ok; if (ok) n++; });
          g.hidden = !n; g.open = !!q && n > 0; total += n;
        });
        const prov = q.length > 2 && zonas ? zonas.lista.filter(p => normal(p.nombre).includes(q)) : [];
        const caja = document.getElementById('res-prov');
        caja.hidden = !prov.length;
        caja.innerHTML = prov.map(p => `<a href="${raiz}${pais.zonas.enMapa ? pais.zonas.url + '#' + p.id : `${paisId}/${p.id}/index.html`}">${T.verZona(p.nombre)}</a>`).join(' · ');
        document.getElementById('sin-res').hidden = total > 0 || prov.length > 0;
      });
      document.getElementById('form-pregunta').addEventListener('submit', e => { e.preventDefault(); const v = document.getElementById('pregunta').value.trim(); if (v) responder(v); });
      document.querySelector('.ej').addEventListener('click', e => { const b = e.target.closest('button[data-ej]'); if (b) { document.getElementById('pregunta').value = b.dataset.ej; responder(b.dataset.ej); } });
    },

    /* ---------- Perfil y vencimientos ---------- */
    proximosVencimientos(paisId, perfil) {
      const datos = Calc.paises[paisId];
      if (!datos || !datos.vencimientos) return [];
      const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      return datos.vencimientos.filter(v => v.perfiles.some(p => perfil.includes(p)))
        .map(v => ({ ...v, fecha: v.proxima(hoy) }))
        .sort((a, b) => (a.fecha ? a.fecha.getTime() : Infinity) - (b.fecha ? b.fecha.getTime() : Infinity));
    },
    vencimientoHTML(v) {
      const f = v.fecha ? v.fecha.toLocaleDateString(Calc.t.locale, { day: 'numeric', month: 'short' }) : (v.cuando || Calc.t.cadaMes);
      return `<li><time>${f}</time><div><strong>${v.titulo}</strong><small>${v.detalle}</small></div></li>`;
    },
    paginaPerfil() {
      const raiz = document.body.dataset.raiz || './', T = Calc.t.perfil;
      const paisId = Calc.paisActual(), datos = Calc.paises[paisId] || {};
      let perfil = leer(Calc.clavePerfil(), []);
      const perfiles = datos.perfiles || {};
      document.body.innerHTML = Calc.cabecera(raiz) + `
      <main class="envoltura">
        <section class="calc-cab"><h1>${T.titulo}</h1>
          <p>${T.bajada}</p></section>
        <form class="perfiles" id="perfiles">${Object.entries(perfiles).map(([k, p]) =>
          `<label><input type="checkbox" id="perfil-${k}" value="${k}" ${perfil.includes(k) ? 'checked' : ''}>${p.nombre}</label>`).join('')}</form>
        <section class="seccion"><h2>${T.vencimientos}</h2><div id="venc"></div>
          <p class="aviso" style="margin-top:10px">${datos.notaVencimientos || T.nota}</p></section>
        <section><h2>${T.calcs}</h2><div class="tarjetas" id="mis-calcs"></div></section>
      </main>` + Calc.pie();
      Calc.conectarPais();
      const pintar = () => {
        const venc = Calc.proximosVencimientos(paisId, perfil);
        document.getElementById('venc').innerHTML = perfil.length
          ? (venc.length ? `<ul class="vencimientos">${venc.map(Calc.vencimientoHTML).join('')}</ul>` : `<p>${T.sinVenc}</p>`)
          : `<p>${T.elegi}</p>`;
        const claves = [...new Set(perfil.flatMap(p => (perfiles[p] || {}).calcs || []))].filter(k => Calc.defs[k]);
        document.getElementById('mis-calcs').innerHTML = claves.map(k => {
          const d = Calc.defs[k], c = CATEGORIAS[d.cat];
          return `<a class="tarjeta" href="${Calc.url(k, raiz)}"><span class="chip" style="background:${c.color}">${Calc.nombreCat(d.cat)}</span><h3>${d.titulo}</h3><p>${d.corto || d.desc}</p></a>`;
        }).join('') || `<p class="aviso">${T.vacio}</p>`;
      };
      document.getElementById('perfiles').addEventListener('change', () => {
        perfil = [...document.querySelectorAll('#perfiles input:checked')].map(i => i.value);
        guardar(Calc.clavePerfil(), perfil); pintar();
      });
      pintar();
    }
  };

  window.Calc = Calc;
})();
