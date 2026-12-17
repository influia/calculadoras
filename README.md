# Calculadoras

Sitio de calculadoras gratuitas para países de habla hispana. Empieza por Argentina.

## Cómo está armado

Es un sitio estático (HTML, CSS y JavaScript, sin compilación), listo para GitHub Pages.

- `index.html`: portada con selector de país, "Preguntale a la calculadora" y el listado.
- `perfil.html`: "Mi perfil", tablero personal con vencimientos (se guarda en el navegador).
- `ar/*.html`, `general/*.html`: una página por calculadora.
- `assets/js/core.js`: lo común a todas (formulario, resultados, escenarios "¿y si…?", ver en dólares, perfil, buscador).
- `assets/js/paises/ar.js`: cifras oficiales de Argentina y sus calculadoras.
- `assets/js/general.js`, `finanzas.js`, `negocios.js`, `matematica.js`, `salud.js`, `fechas.js`, `conversiones.js`, `hogar.js`: calculadoras que sirven en cualquier país.
- `herramientas/generar-paginas.js`: crea una página HTML por calculadora, la portada, el perfil y el sitemap. Correrlo con `node herramientas/generar-paginas.js` después de agregar o renombrar una calculadora.

## Agregar un país

1. Crear `assets/js/paises/<codigo>.js` con `Calc.datosPais(...)` y sus `Calc.registrar(...)`.
2. Marcar el país como `activo: true` en la lista `PAISES` de `core.js`.
3. Sumar el archivo a la lista `ARCHIVOS` de `herramientas/generar-paginas.js` y correrlo.

## Actualizar cifras

Todas las cifras de Argentina están al principio de `assets/js/paises/ar.js`, con su fuente.
Al cambiarlas, actualizar también el campo `actualizado` de la calculadora correspondiente.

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
