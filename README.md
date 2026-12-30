# Calculadoras

Sitio de calculadoras gratuitas para países de habla hispana. Por ahora: Argentina, Bolivia, México, Chile, Uruguay, Paraguay, Perú, Ecuador, Colombia, Panamá, República Dominicana, Guatemala, Honduras, Venezuela, Costa Rica, El Salvador, Puerto Rico, Nicaragua, Cuba, Brasil (en portugués) y España.

## Cómo está armado

Es un sitio estático (HTML, CSS y JavaScript, sin compilación), listo para GitHub Pages.

- `index.html`: portada con selector de país, "Preguntale a la calculadora" y el listado.
- `perfil.html`: "Mi perfil", tablero personal con vencimientos (se guarda en el navegador).
- `ar/*.html`, `bo/*.html`, `general/*.html`: una página por calculadora.
- `assets/js/core.js`: lo común a todas (formulario, resultados, escenarios "¿y si…?", ver en dólares, perfil, buscador).
- `assets/js/paises/ar.js`: cifras oficiales de Argentina y sus calculadoras.
- `assets/js/paises/bo.js`: cifras oficiales de Bolivia y sus calculadoras nacionales. `bo-departamentos.js`: feriados, herencias y lo propio de cada departamento.
- `assets/js/paises/br.js`: cifras oficiales de Brasil, cuentas compartidas y calculadoras de trabajo. Siguen `br-inss.js`, `br-impostos.js`, `br-negocios.js`, `br-financas.js` y `br-casa.js`.
- `assets/js/paises/br-estados-dados.js`: IPVA, herencias e ICMS de cada estado. `br-estados.js` arma las calculadoras, `br-estados-ui.js` las páginas del mapa.
- `assets/js/idioma-pt.js`: textos de la interfaz en portugués. Los de español están en `core.js` (`ES`), con las mismas claves.
- `assets/js/paises/ar-mercadopago.js`: comisiones y calculadoras de Mercado Pago. Cambian seguido: revisar las tablas del principio y sus fechas `ACT` y `ACT_REND`.
- `assets/js/paises/ar-dolar.js`: precios, historia y calculadoras del dólar. `assets/js/dolar-ui.js` arma la página `ar/dolar.html` y `herramientas/dolar.js` tiene su texto fijo y las noticias (`NOTICIAS`, escritas por nosotros con enlace a la fuente).
- `ar/changuito.html`: comparador de supermercados. `herramientas/changuito.py` resume cada día la base SEPA y `.github/workflows/changuito.yml` deja el resultado en la rama `datos` (un solo commit que se pisa). `assets/js/changuito-ui.js` arma la página, `herramientas/changuito-pagina.js` tiene el texto fijo y `herramientas/changuito-canastas.json` las listas armadas.
- `assets/js/paises/ar-alquileres.js`: aumento de alquiler por IPC, ICL o porcentaje, inflación entre fechas y lo que completa `ar/alquileres.html` (gráfico y tablas). Texto fijo en `herramientas/guias-alquileres.js`. El ICL lo escribe la persona: el BCRA no permite usar sus contenidos con fines comerciales sin autorización, así que no lo copiamos.
- `assets/js/paises/ar-sueldo-inflacion.js`: "Inflación y sueldo". Usa la inflación que trae `ar-alquileres.js`. El sueldo promedio (`RIPTE`) se carga a mano una vez por mes desde argentina.gob.ar. Texto fijo en `herramientas/guia-sueldo-inflacion.js`.
- `assets/js/paises/ar-rendimientos.js`: "Dónde rinde más tu plata", con las tasas del día. Su texto y su gráfico están en `herramientas/guia-donde-rinde.js`. Una vez por mes, cuando sale la inflación, correr `node herramientas/actualizar-rendimiento-mp.js` y el generador.
- `assets/js/paises/ar-anses.js`: calendario y montos de ANSES. `assets/js/anses-ui.js` arma `ar/cuando-cobro.html` y `herramientas/anses.js` tiene su texto fijo.
- `assets/js/general.js`, `finanzas.js`, `negocios.js`, `matematica.js`, `salud.js`, `fechas.js`, `conversiones.js`, `hogar.js`: calculadoras que sirven en cualquier país.
- `assets/js/paises/ar-provincias-datos.js`: valores 2026 de cada provincia. `ar-provincias.js` arma con ellos las calculadoras provinciales (`ar/<provincia>/<tema>.html`).
- `assets/js/paises/ar-mapa.js` (contornos, de Natural Earth, dominio público), `assets/js/mapa.js` (mapa interactivo) y `assets/js/provincias-ui.js` (`ar/provincias.html` y la portada de cada provincia).
- `herramientas/guias-provincias.js`: texto fijo de las páginas provinciales, sale de los mismos datos.
- `herramientas/generar-paginas.js`: crea una página HTML por calculadora, la portada, el perfil y el sitemap. Correrlo con `node herramientas/generar-paginas.js` después de agregar o renombrar una calculadora.

## Contenido extra

- `herramientas/ampliaciones.js`: secciones, tablas y preguntas que se suman a la guía de las calculadoras generales.
- `herramientas/provincias-textos.js`: lo propio de cada provincia y la comparación con las cercanas. Releer los textos al cambiar las leyes de enero.
- `herramientas/comparativas.js`: páginas `ar/comparar-<tema>.html` con las 24 jurisdicciones.
- `herramientas/glosario.js` y `herramientas/como-calculamos.html`.
- Videos: `assets/videos/<ruta con guiones>.mp4` y `.jpg` (por ejemplo `ar-aguinaldo.mp4`). La página muestra el video solo si están los dos archivos.

## Artículos y novedades

`herramientas/articulos.js` tiene los artículos (`ARTICULOS`) y los cambios del sitio (`NOVEDADES`), del más nuevo al más viejo.
Los números salen de las mismas calculadoras. Después de sumar uno: `node herramientas/generar-imagenes.js`
(crea la portada, necesita Playwright) y `node herramientas/generar-paginas.js`. Si se corrige un artículo, agregarle `actualizado`.

## Franja de noticias de la portada

`Calc.zocalo` (en `core.js`) mezcla el dólar del momento, los próximos vencimientos, los avisos del país (`datos.avisos`, por ahora el de ANSES),
las `NOTICIAS` de `herramientas/dolar.js` y los tres últimos artículos. Las noticias dejan de mostrarse a los 30 días. No copiar titulares de los diarios.

## Agregar un país

1. Crear `assets/js/paises/<codigo>.js` con `Calc.datosPais(...)` y sus `Calc.registrar(...)`.
2. Marcar el país como `activo: true` en la lista `PAISES` de `core.js`.
3. Sumar el archivo a las listas `ARCHIVOS` y `PORTADA` de `herramientas/generar-paginas.js` y correrlo.

## Actualizar cifras

Todas las cifras de Argentina están al principio de `assets/js/paises/ar.js`, con su fuente. Las de Bolivia, al principio de `assets/js/paises/bo.js`.
Al cambiarlas, actualizar también el campo `actualizado` de la calculadora correspondiente.

### ANSES (todos los meses)

En `assets/js/paises/ar-anses.js`: sumar el mes a `MONTOS` con los valores de la resolución (sacar `aproximado` cuando sean los oficiales),
y a `AUH_CONFIRMADO` cuando se publiquen las fechas de AUH. Revisar si el bono sigue y cambiar el decreto citado en `herramientas/anses.js`.
Correr el generador. En diciembre, cargar el `CALENDARIO` del año siguiente. Si un mes falta, la página avisa y muestra el último con su nombre.

### Provincias

Las leyes impositivas provinciales cambian cada enero. Revisar `ar-provincias-datos.js` provincia por provincia,
cambiar la ley citada y correr el generador. Si un valor no se puede confirmar, sacar el campo: la calculadora
de esa provincia deja de publicarse y desaparece de las comparaciones. La fecha visible es `revisado` (o la de `registrar`).

### México

Datos y cuentas compartidas en `assets/js/paises/mx.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `mx-trabajo.js`, `mx-imss.js`, `mx-impuestos.js`, `mx-finanzas.js`, `mx-vida.js` y `mx-estados.js`; lo que cambia por estado, en `mx-estados-datos.js`. Guías: `herramientas/guias-mexico.js`. Textos en "tú", con portada propia (`mx/index.html`) que suma las generales. No hay una página por estado: casi todo es federal y quedarían 32 páginas iguales. Un dato sin confirmar en dos fuentes va en `null`.

En enero y febrero: UMA (rige desde el 1/2), Anexo 8 del ISR, subsidio para el empleo, montos de Bienestar y becas, ISAI de la CDMX, ISN, hospedaje y tenencia, y si se publicó en el DOF el IVA de 8% de la frontera. Cada mes: Cetes, UDI y precios de CFE.

### Brasil

En enero: tabla del INSS y salario-família (`D.inss`, `D.teto`), IRRF, seguro-desemprego y límite del abono en `br.js`; unidades fiscales, IPVA e ITCMD en `br-estados-dados.js`. Durante el año: Selic, CDI, poupança, IPCA e IGP-M (`D`). En marzo de 2027 empieza la CBS y sale PIS/Cofins. Las guías están en `herramientas/guias-brasil.js` y `guias-estados-br.js`. Brasil tiene portada propia (`br/index.html`) y no se mezcla con las calculadoras generales ni con los listados en español.

`br/juros-dos-bancos.html` y `br/combustivel.html` usan datos que `.github/workflows/brasil.yml` resume cada día en la rama `datos-br`: `herramientas/juros-br.py` (Banco Central, ODbL, tasas por banco) y `herramientas/combustivel-br.py` (ANP, encuesta semanal de precios; los acentos que faltan se ponen con `br-acentos.txt`). En el navegador, `br-juros-ui.js` y `br-combustivel-ui.js`; textos fijos en `herramientas/juros-br-pagina.js` y `combustivel-br-pagina.js`. Si una fuente falla quedan sus datos anteriores y la tarea avisa en rojo. Para probar en la computadora, `window.BRASIL_DADOS` apunta a una carpeta local.

### España

`assets/js/paises/es.js` tiene las cifras oficiales (`D`), las fuentes (`F`) y las cuentas compartidas; siguen `es-pensiones.js`, `es-impuestos.js`, `es-negocios.js`, `es-finanzas.js` y `es-casa.js`. Por comunidad: `es-comunidades-datos.js` (escalas, ITP, herencias, festivos), `es-comunidades.js` y `es-comunidades-ui.js`. Los textos de la interfaz están en `idioma-es-es.js`, las guías en `herramientas/guias-espana.js` y `guias-comunidades-es.js`, y las páginas las arma `herramientas/espana.js`. Va en español de España (tuteo), con portada propia (`es/index.html`), sin mezclarse con las generales. No lleva el código de anuncios hasta activar en AdSense el mensaje de consentimiento que exige la UE.

En enero: orden de cotización 2027 (bases, MEI y tramos de empleada de hogar), leyes autonómicas de 2027 (Aragón, Castilla y León, Galicia y Navarra), interés de demora comercial del semestre y complemento de infancia del IMV. En febrero: descuento del bono social. En junio: herencias entre hermanos en la Comunidad Valenciana. Cada mes: euríbor, IPC e IRAV.

`claves` con `prioridad`: en España las calculadoras generales (sueldo neto, Renta, hipoteca) llevan prioridad negativa para que gane la más específica.

### Chile

Datos y cuentas compartidas en `assets/js/paises/cl.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `cl-trabajo.js`, `cl-pension.js`, `cl-impuestos.js`, `cl-negocios.js`, `cl-finanzas.js`, `cl-vida.js` y `cl-regiones.js`; lo que cambia por región, en `cl-regiones-datos.js`. Páginas: `herramientas/chile.js`; guías: `herramientas/guias-chile.js`. Textos en "tú", con portada propia (`cl/index.html`) que suma las generales. No hay una página por región: casi todo es nacional. El mapa (`cl-mapa.js`) va cortado en tres tramos porque el país es muy largo.

En enero: ingreso mínimo (decreto, a más tardar el 15), asignación familiar y SUF, contribuciones del primer semestre, interés penal del F29. En febrero: PGU y topes imponibles (90 UF y 135,2 UF). En marzo: topes del Fondo de Cesantía Solidario. En agosto: aporte del empleador (4,25%). Cada mes: UTM, UF (`ufDia` cubre del 10/12/2026 al 9/1/2027), IPC, tasa máxima convencional y tasa hipotecaria.

`cl/bencina.html` y `cl/feria-o-super.html` usan precios que `.github/workflows/chile.yml` resume tres veces por día en la rama `datos-cl`: `herramientas/bencina-cl.py` (Bencina en Línea, CNE) y `herramientas/feria-cl.py` (ODEPA, semanal). La bencina comparte `assets/js/gasolina-ui.js` con México (`PAISES`); la feria está en `cl-feria-ui.js`. Textos fijos en `herramientas/bencina-cl-pagina.js` y `feria-cl-pagina.js`. Si una fuente falla quedan sus precios anteriores y GitHub avisa con la tarea en rojo. Para probar en la computadora, `window.CHILE_DATOS` apunta a una carpeta local con la salida de los programas.

### Colombia

Datos y cuentas compartidas en `assets/js/paises/co.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `co-trabajo.js`, `co-pension.js`, `co-impuestos.js`, `co-negocios.js`, `co-finanzas.js`, `co-vida.js` y `co-departamentos.js`, que también tiene los datos por departamento (cuota monetaria, gasolina e IVA). Guías: `herramientas/guias-colombia.js`; páginas: `herramientas/colombia.js`. Textos en "tú", portada propia (`co/index.html`) que suma las generales y un solo mapa, sin una página por departamento.

En enero: UVT definitiva (`D.uvt` es la propuesta de la DIAN), inflación del año (`D.ipcNov`, arriendos), UVB (multas y matrícula mercantil), cuota monetaria, tarifas de notaría y registro. En abril: reforma pensional. En julio: recargo dominical de 100 %. Cada mes: usura, interés de mora, gasolina y tasas de CDT.

`co/donde-rinde-mas.html` (`rinde-ui.js`) y `co/dolar.html` (`dolar-pais-ui.js`) piden los datos en vivo a datos.gov.co desde el navegador: tasas de captación (`axk9-g2nh`) y TRM (`32sa-8pi3`), las dos de la Superfinanciera con licencia CC BY-SA 4.0. No hay tarea ni rama de datos. Los dos programas aceptan más países en su tabla `PAISES`. Textos fijos en `herramientas/rinde-co-pagina.js` y `dolar-co-pagina.js`. Para probar con datos guardados, `window.COLOMBIA_DATOS` cambia la dirección.

### Uruguay

Datos y cuentas compartidas en `assets/js/paises/uy.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `uy-trabajo.js`, `uy-bps.js`, `uy-impuestos.js`, `uy-negocios.js`, `uy-finanzas.js`, `uy-casa.js` y `uy-departamentos.js`, que también tiene los datos de los 19 departamentos. Guías: `herramientas/guias-uruguay.js`; páginas: `herramientas/uruguay.js`. Portada propia (`uy/index.html`) que suma las generales, y un solo mapa sin una página por departamento. Un dato sin confirmar va en `null`.

En enero: BPC (mueve IRPF, IASS, FONASA y topes), BFC, cuotas de monotributo y literal E, topes de seguro de paro y enfermedad, pasividades, tarifas de UTE y OSE, y el coeficiente de alquileres. En julio: salario mínimo (`D.smJulio`) y servicio doméstico. Cada mes: UI, UR, combustibles, letras del BCU y coeficiente de alquileres.

`uy/dolar.html` (`dolar-pais-ui.js`, el mismo de Colombia) y `uy/alquileres.html` (`uy-alquileres-ui.js`) piden los datos en vivo a datosuruguay.com (CC BY 4.0, con enlace visible obligatorio; 300 pedidos por hora por visitante). Los coeficientes de alquiler que esa web todavía no tiene salen de `COEF`, en `uy-casa.js`: hay que cargarlos cada mes. Textos fijos en `herramientas/dolar-uy-pagina.js` y `alquileres-uy-pagina.js`.

### Paraguay

Datos y cuentas compartidas en `assets/js/paises/py.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `py-trabajo.js`, `py-ips.js`, `py-impuestos.js`, `py-negocios.js`, `py-finanzas.js`, `py-casa.js` y `py-departamentos.js`, que también tiene los datos de los departamentos. Guías: `herramientas/guias-paraguay.js`; páginas: `herramientas/paraguay.js`. Mismo modelo que Uruguay: portada propia (`py/index.html`) y un solo mapa. El dólar se escribe a mano: no hay una cotización abierta confirmada.

En enero: decreto de feriados movibles, patente e inmobiliario, y pensión de adultos mayores. En julio: salario mínimo y jornal (`D.sm`, `D.jornal`, `D.parcial`), que mueven multas, bonificación familiar, topes del IPS y garantía de depósitos. Cada mes: tope de usura, tasas de CDA, combustibles e inflación.

Secciones especiales: `py/dolar.html` (`py-dolar-ui.js`; casas de cambio en vivo de cotizaciones.volpe.com.py, un proyecto abierto; `MENSUAL` se completa a mano cada mes con el valor del Banco Central) y `py/combustibles.html` (precios por emblema a mano en `tanque-ui.js`, junto con `D.combustible`).


### Perú

Datos y cuentas compartidas en `assets/js/paises/pe.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `pe-trabajo.js`, `pe-pensiones.js`, `pe-impuestos.js`, `pe-negocios.js`, `pe-finanzas.js`, `pe-vida.js` y `pe-departamentos.js`, que también tiene los datos de los departamentos. Guías: `herramientas/guias-peru.js`; páginas: `herramientas/peru.js`. Mismo modelo que Uruguay: portada propia (`pe/index.html`) y un solo mapa, con Lima Metropolitana y Lima provincias por separado. Los textos van de "tú" y los números con coma de miles. El dólar se escribe a mano.

Secciones especiales: `pe/dolar.html` (`dolar-pais-ui.js`) y `pe/inflacion.html` (`pe-inflacion-ui.js`). Los datos salen del Banco Central de Reserva por la tarea "Dólar de Bolivia y Perú" (`.github/workflows/dolar.yml`, `herramientas/dolar-datos.py`, rama `datos-dolar`). Permiten reproducirlos citando la fuente.

En enero: UIT (`D.uit`, `D.uitAnio` y el conversor), topes de suspensión de cuarta, prima y tope de las AFP. Cuando salga el decreto: sueldo mínimo de S/ 1,300 (`D.rmv`). En mayo y noviembre: tasas máximas del BCRP. En junio: jornales de construcción civil. Cada mes: luz, combustibles, inflación y tasas promedio.


### Ecuador

Datos y cuentas compartidas en `assets/js/paises/ec.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `ec-trabajo.js`, `ec-iess.js`, `ec-impuestos.js`, `ec-negocios.js`, `ec-finanzas.js`, `ec-casa.js` y `ec-provincias.js`, que también tiene los datos de las provincias. Guías: `herramientas/guias-ecuador.js`; páginas: `herramientas/ecuador.js`. Portada propia (`ec/index.html`) y un solo mapa. La moneda es el dólar, así que no hay conversor. `D.leyDecimos` decide si los décimos aportan al IESS por defecto: pasa a `'si'` cuando la ley de diciembre de 2026 salga en el Registro Oficial.

Secciones especiales, las dos a mano: `ec/combustibles.html` (precios en `tanque-ui.js`, el 12 de cada mes, junto con `D.gasolina`) y `ec/donde-rinde-mas.html` (tasas por entidad en `ec-rinde-ui.js`, cada mes, del tarifario enlazado en cada una).

En enero: salario básico (`D.sbu`, mueve multas, tasas, topes y notaría), tablas de renta y herencias, canasta para gastos personales, topes de pensión, monto libre del ISD, tarifario de la ANT y feriados. El 12 de cada mes: combustibles. Cada mes: tasas máximas del Banco Central, inflación y canasta.

### Panamá

Datos y cuentas compartidas en `assets/js/paises/pa.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `pa-trabajo.js`, `pa-css.js`, `pa-impuestos.js`, `pa-negocios.js`, `pa-finanzas.js`, `pa-casa.js` y `pa-provincias.js`, que también tiene los datos de provincias y comarcas. Guías: `herramientas/guias-panama.js`; páginas: `herramientas/panama.js`. Portada propia (`pa/index.html`) y un solo mapa, con límites del Instituto Smithsonian (CC BY 4.0, hay que citarlo). El balboa vale un dólar, así que no hay conversor.

Secciones especiales: `pa/gasolina.html` (`pa-gasolina-ui.js`) y `pa/super.html` (`pa-super-ui.js`). Los precios salen de los PDF de Acodeco: `herramientas/acodeco-pa.py` los lee y `.github/workflows/panama.yml` los deja en la rama `datos-pa`. Los máximos de combustible se cargan a mano.

El 8 de enero de 2027 y después cada 14 días: combustibles (`D.gasolina`, `D.gasolinaHasta`, `D.gasolinaVence`). En enero: tarifa de luz del semestre (`D.luz`) y montos del PASE-U. El 1 de marzo: la cuota de la empresa a la CSS sube a 14.25%. En enero de 2028: salario mínimo. Cada mes: canasta, inflación, gas y tasas promedio.

### República Dominicana

Datos y cuentas compartidas en `assets/js/paises/do.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `do-trabajo.js`, `do-pension.js`, `do-impuestos.js`, `do-negocios.js`, `do-finanzas.js`, `do-vida.js` y `do-provincias.js`, que también tiene los datos de las provincias. Guías: `herramientas/guias-dominicana.js`; páginas: `herramientas/dominicana.js`. Portada propia (`do/index.html`) y un solo mapa. Los textos van de "tú" y los números con coma de miles. El dólar se escribe a mano. La canasta y la pobreza se publican por macrorregión, no por provincia.

En enero: mínimo exento del IPI (`D.ipi`), interés de la DGII (`D.interes`), reglamento nuevo del RST (faltaba el definitivo) y fechas del marbete. En febrero y junio: salarios mínimos y topes de la TSS. En octubre: dependiente adicional. Cada trimestre: luz (`LUZ` en `do-vida.js`). Cada semana: combustibles (`D.galon`). Cada mes: tasas del Banco Central, inflación, canasta y rentabilidad de las AFP.

`do/combustibles.html` y `do/colmado-o-super.html` usan precios que `.github/workflows/dominicana.yml` resume tres veces por día en la rama `datos-do`: `herramientas/combustibles-do.py` (la semana vigente sale de la portada del MICM; la historia desde 2010, de su CSV) y `herramientas/mercado-do.py` (tres CSV del MICM, que se actualizan más o menos una vez por mes). La lista `PRODUCTOS` empareja las filas por número y nombre. Los precios que no se parecen a la historia del producto se descartan: desde octubre de 2026 el archivo de colmados trae varias filas corridas. En pantalla: `do-combustibles-ui.js` y `do-colmado-ui.js`; textos fijos en `herramientas/combustibles-do-pagina.js` y `colmado-do-pagina.js`.

### Guatemala

Datos y cuentas compartidas en `assets/js/paises/gt.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `gt-trabajo.js`, `gt-igss.js`, `gt-impuestos.js`, `gt-negocios.js`, `gt-finanzas.js` y `gt-casa.js`; los datos de los departamentos, en `gt-departamentos.js`. Guías: `herramientas/guias-guatemala.js`; páginas: `herramientas/guatemala.js`. Portada propia (`gt/index.html`) y un solo mapa. Los textos van de "tú" y los montos como `Q1,234.50`. El dólar se escribe a mano.

En enero: salario mínimo (`D.minimo`, mueve la deducción del ISR y el tope de pequeño contribuyente), años de la calcomanía y del traspaso, asuetos. En febrero, mayo, agosto y noviembre: luz (`D.luz`). Cada mes: combustibles y gas (`D.gasolina`, `D.gas`), canasta, inflación, tasas y dólar. El 30 de junio de 2027 termina la baja de impuestos a los combustibles. Falta que la Corte de Constitucionalidad resuelva sobre la reforma del IUSI.

`gt/gasolina.html` y `gt/mercado.html` usan precios que `.github/workflows/guatemala.yml` resume de lunes a sábado en la rama `datos-gt` con `herramientas/precios-gt.py`, que lee los PDF del Ministerio de Energía y Minas (lunes) y del MAGA (cada mes) con `pdftotext`. Algunas semanas el PDF de referencia por municipio es una imagen: queda el anterior. En pantalla: `gt-gasolina-ui.js` y `gt-mercado-ui.js`; textos fijos en `herramientas/gasolina-gt-pagina.js` y `mercado-gt-pagina.js`.

### Honduras

Datos y cuentas compartidas en `assets/js/paises/hn.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `hn-trabajo.js`, `hn-ihss.js`, `hn-impuestos.js`, `hn-negocios.js`, `hn-finanzas.js` y `hn-vida.js`; los datos de los departamentos, en `hn-departamentos.js`. Guías: `herramientas/guias-honduras.js`; páginas: `herramientas/honduras.js`. Portada propia (`hn/index.html`) y un solo mapa. Los textos van de "vos" y los montos como `L 1,234.50`. El dólar se escribe a mano.

En enero: tabla del ISR (`D.isr`), techo del IHSS y piso del RAP (`D.techo`), Fosede, salarios mínimos (podían ajustarse por la inflación de diciembre). Cada trimestre: luz (`D.luz`; faltaba aprobar la tarifa de 2027, `D.luzNueva`). Cada semana: combustibles de las calculadoras (`D.galon`). Cada mes: tasas, inflación, dólar y canasta. En mayo: bono educativo. En julio: matrícula.

`hn/combustibles.html` y `hn/feria-o-super.html` usan precios que `.github/workflows/honduras.yml` resume tres veces por día en la rama `datos-hn`. `herramientas/combustibles-hn.py` lee los PDF por municipio de la Secretaría de Energía, que salen con atraso, y la imagen semanal con Tegucigalpa y San Pedro Sula (con `tesseract`): cada precio leído se comprueba con el de la semana anterior más el cambio que trae la misma imagen, y si no cierra se descarta. Si la Secretaría cambia el diseño de la imagen, hay que ajustar las posiciones en `leer_imagen`. Mientras no sale el PDF de la semana, la página estima el precio de cada municipio y lo dice. `herramientas/canasta-hn.py` lee los monitoreos del OBSAN-UNAH. En pantalla: `hn-combustibles-ui.js` y `hn-feria-ui.js`; textos fijos en `herramientas/combustibles-hn-pagina.js` y `feria-hn-pagina.js`.

### Venezuela

Datos y cuentas compartidas en `assets/js/paises/ve.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `ve-trabajo.js`, `ve-ivss.js`, `ve-impuestos.js`, `ve-negocios.js`, `ve-finanzas.js`, `ve-vida.js` y `ve-estados.js`, que también tiene los datos de los estados. Guías: `herramientas/guias-venezuela.js`; páginas: `herramientas/venezuela.js`. Portada propia (`ve/index.html`) y un solo mapa. Los textos van de "tú" y los montos como `Bs. 1.234,56`. Los campos con `vivo: 'oficial'` o `'paralelo'` arrancan con el dólar del día (ve.dolarapi.com).

Secciones: `ve/dolar.html` (`dolar-pais-ui.js`; textos en `herramientas/dolar-ve-pagina.js`) consulta DolarApi desde el navegador, que pide citar la fuente y no consultar más de una vez cada tres horas: por eso guarda una copia. `ve/inflacion.html` (`ve-inflacion-ui.js`, `herramientas/inflacion-ve-pagina.js`) usa datos cargados a mano.

Cada mes: índice de precios (`D.inpc`), dólar al cierre (`D.cierre`), tasas del BCV, canasta, bonos y pasaje. En enero: feriados bancarios. En marzo: unidad tributaria e ISLR.

### Costa Rica

Datos y cuentas compartidas en `assets/js/paises/cr.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `cr-trabajo.js`, `cr-caja.js`, `cr-impuestos.js`, `cr-negocios.js`, `cr-finanzas.js`, `cr-vida.js` y `cr-provincias.js`, que también tiene los datos de las provincias. Guías: `herramientas/guias-costarica.js`; páginas: `herramientas/costarica.js`. Portada propia (`cr/index.html`) y un solo mapa. Los textos van de "vos". El país usa el formato `es-CO` a propósito: `es-CR` separa los miles con espacio, y la prensa y los bancos usan punto. El dólar se escribe a mano.

Secciones `cr/buses.html` y `cr/luz.html`: programa en `cr-tarifas-ui.js`, textos en `herramientas/buses-cr-pagina.js` y `luz-cr-pagina.js`. Los datos son de la Aresep: los baja cada día `.github/workflows/costarica.yml`, los resume `herramientas/aresep-cr.py` y quedan en la rama `datos-cr`. No se publican los operadores que son personas físicas.

En enero: salarios mínimos, tramos de renta, salario base (multas), marchamo, base mínima contributiva y escala de independientes de la Caja, calendario de Hacienda. En enero y julio: tasas máximas. Cada tres meses: peajes de la Ruta 27. Cada mes: combustibles, inflación y tasa básica pasiva.

### El Salvador

Datos y cuentas compartidas en `assets/js/paises/sv.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `sv-trabajo.js`, `sv-pension.js`, `sv-impuestos.js`, `sv-negocios.js`, `sv-finanzas.js`, `sv-vida.js` y `sv-departamentos.js`, que también tiene los datos de los 14 departamentos (Encuesta de Hogares 2025). Guías: `herramientas/guias-elsalvador.js`; páginas: `herramientas/elsalvador.js`. Portada propia (`sv/index.html`) y un solo mapa. Los textos van de "tú" y los números con coma de miles. La moneda es el dólar, así que no hay conversor.

Secciones especiales: `sv/donde-rinde-mas.html` (`rinde-ui.js`, el mismo de Colombia) y `sv/que-banco-cobra-menos.html` (`sv-prestamos-ui.js`), con texto fijo en `herramientas/bancos-sv-paginas.js`. Las tasas salen del PDF que la Superintendencia publica cada mes: `herramientas/tasas-sv.py` lo resume en `assets/datos/sv-tasas.json`. Se corre a mano entre el 5 y el 10 de cada mes: el sitio de la Superintendencia rechaza a los servidores de GitHub (403), así que no hay tarea automática. El PDF cambia de diseño: si algo no cierra, el programa no escribe nada.

Cada 14 días: combustibles (`D.gasolina`, `gasolinaHasta`). Cada mes: gas propano, inflación, canasta y tasas de depósitos (`D.bancos`, para la calculadora, y `herramientas/tasas-sv.py` para las secciones). Cada enero: garantía de depósitos (`D.igd` y `rinde-ui.js`). Cada tres meses: luz (`D.luz`). En octubre: monto del aguinaldo exento de renta (`D.exentoAguinaldo`, se aprueba cada año). En 2027: reforma de pensiones anunciada (`sv-pension.js`). Fuera por no poder confirmarse: tabla de ANDA, tasas máximas de usura, pensiones de invalidez y sobrevivencia.

### Puerto Rico

Datos y cuentas compartidas en `assets/js/paises/pr.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `pr-trabajo.js`, `pr-retiro.js`, `pr-contribuciones.js`, `pr-negocios.js`, `pr-finanzas.js`, `pr-vida.js` y `pr-municipios.js`, que también tiene los datos de los 78 municipios (tasas del CRIM 2026-27 y encuesta del Censo 2020-2024). Guías: `herramientas/guias-puertorico.js`; páginas: `herramientas/puertorico.js`. Portada propia (`pr/index.html`) y un solo mapa. Los textos van de "tú". La moneda es el dólar, así que no hay conversor.

Secciones especiales: `pr/gasolina.html` (`pr-gasolina-ui.js`) y `pr/luz.html` (`pr-luz-ui.js`, con las tarifas de `D.luz`), con texto fijo en `herramientas/puertorico-paginas.js`. Los precios de la gasolina son de DACO: los baja `.github/workflows/puertorico.yml` tres veces por día, los resume `herramientas/gasolina-pr.py` y quedan en la rama `datos-pr`. Si esa rama no responde, la página usa `D.gasolina`, que también usan las calculadoras y se cambia a mano.

Cada enero: tope y aumento del Seguro Social, Medicare (`D.parteB`), peajes, tasas del crédito por trabajo (boletín de Hacienda, sale en febrero), feriados. Cada tres meses (1 de enero, abril, julio y octubre): factores de la luz (`D.luz.factores` y `D.luz.historia`). En julio: tarifa base de la luz, agua y tasas del CRIM. Cada mes: inflación y tasas de interés. Fuera por no poder confirmarse: costo de la licencia de conducir, PAN, pensión alimentaria y tasas de depósitos por banco.

### Nicaragua

Datos y cuentas compartidas en `assets/js/paises/ni.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `ni-trabajo.js`, `ni-inss.js`, `ni-impuestos.js`, `ni-negocios.js`, `ni-finanzas.js`, `ni-vida.js` y `ni-departamentos.js`, que también tiene los datos de los departamentos. Guías: `herramientas/guias-nicaragua.js`; páginas: `herramientas/nicaragua.js`. Portada propia (`ni/index.html`) y un solo mapa. Los textos van de "vos" y los montos, `C$1,234.50`.

Sección `ni/canasta.html`: programa en `ni-canasta-ui.js`, textos en `herramientas/canasta-ni-pagina.js`. Las planillas del INIDE las lee `herramientas/canasta-ni.py` dos veces por semana (`.github/workflows/nicaragua.yml`) y el resultado queda en la rama `datos-ni`.

Sección `ni/luz.html`: programa en `ni-luz-ui.js`, textos en `luz-ni-pagina.js`. La tarifa se carga a mano en `D.luz`, con los pliegos que el INE publica cada mes (en 2026 no cambió). Control: 100 kWh en Managua tienen que dar lo mismo que la fila de luz de la canasta del INIDE por 100.

En enero: tarifa de luz, timbres, zona franca y sticker de rodamiento. En marzo: salarios mínimos. Cada mes: inflación, canasta (`D.canasta`), combustibles, gas y tasas.

### Cuba

Datos y cuentas compartidas en `assets/js/paises/cu.js` (`D` y `F`, con sus fuentes). Las calculadoras están en `cu-trabajo.js`, `cu-pension.js`, `cu-impuestos.js`, `cu-negocios.js`, `cu-dinero.js`, `cu-vida.js` y `cu-provincias.js`, que también tiene los datos de las 15 provincias y la Isla de la Juventud. Guías: `herramientas/guias-cuba.js`; páginas: `herramientas/cuba.js`. Portada propia (`cu/index.html`) y un solo mapa. Los textos van de "tú". Los montos se escriben "1,234.50 CUP", sin signo, porque en Cuba "$" también se usa para el dólar.

Secciones especiales: `cu/dolar.html` (`cu-dolar-ui.js`) y `cu/aduana.html` (`cu-aduana-ui.js`, con las reglas y los valores en `cu-aduana.js`). El texto fijo de las dos está en `herramientas/secciones-cu-paginas.js`.

Los sitios oficiales cubanos (.gob.cu) no se pudieron consultar, así que casi todo sale de prensa y guías que citan la norma. Los precios del dólar se cargan a mano en `D.cambio` y `D.cambioDia`, y la historia de la tasa oficial en `SERIE` (`cu-dolar-ui.js`). La tasa de elTOQUE se cita con su fecha: sus condiciones no permiten copiar la serie ni tomarla en forma automática. La página avisa sola cuando los precios tienen más de diez días.

Cada semana, si se puede: dólar y euro. Cada mes: inflación y el último valor de la tasa oficial. En enero de 2027, cuando la Gaceta publique la ley: tramos del impuesto sobre salarios (`D.renta[2027]`), cuotas del régimen simplificado e IVA. Fuera por no poder confirmarse: recargo de horas extra, pensión mínima, tarifas de ómnibus, escala anual de 2026 y montos de multas.

### Bolivia

Secciones especiales: `bo/dolar.html` (`dolar-pais-ui.js`; historia del Banco Central por la tarea "Dólar de Bolivia y Perú", paralelo en vivo de DolarApi) y `bo/combustibles.html` (precios a mano en `tanque-ui.js`: el diésel puede cambiar cada cuatro días).

Revisar en enero (salario mínimo, categorías y fechas) y cuando salga la escala anual del impuesto a vehículos.
Guías: `herramientas/guias-bolivia.js` y `guias-departamentos.js`. Mapa: `bo-mapa.js` y `bo-departamentos-ui.js`.

## Probar en tu computadora

```
python3 -m http.server
```
y abrir http://localhost:8000

## Configuración (Analytics, AdSense, dominio)

Todo está en `config.json`: el ID de Google Analytics (`G-…`), el de AdSense (`ca-pub-…`),
el código de verificación de Search Console y el dominio propio. Después de cambiarlo,
correr `node herramientas/generar-paginas.js`: agrega las etiquetas a todas las páginas y
genera `ads.txt`, `CNAME`, `robots.txt` y `sitemap.xml`.
