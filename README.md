# Calculadoras

Sitio de calculadoras gratuitas para países de habla hispana. Empieza por Argentina.

## Cómo está armado

Es un sitio estático (HTML, CSS y JavaScript, sin compilación), listo para GitHub Pages.

- `index.html`: portada con selector de país, "Preguntale a la calculadora" y el listado.
- `perfil.html`: "Mi perfil", tablero personal con vencimientos (se guarda en el navegador).
- `ar/*.html`, `general/*.html`: una página por calculadora.
- `assets/js/core.js`: lo común a todas (formulario, resultados, escenarios "¿y si…?", ver en dólares, perfil, buscador).
- `assets/js/paises/ar.js`: cifras oficiales de Argentina y sus calculadoras.
- `assets/js/general.js`: calculadoras que sirven en cualquier país (interés compuesto, préstamos, plazo fijo, porcentajes).

## Agregar un país

1. Crear `assets/js/paises/<codigo>.js` con `Calc.datosPais(...)` y sus `Calc.registrar(...)`.
2. Marcar el país como `activo: true` en la lista `PAISES` de `core.js`.
3. Crear una página por calculadora en `<codigo>/`.

## Actualizar cifras

Todas las cifras de Argentina están al principio de `assets/js/paises/ar.js`, con su fuente.
Al cambiarlas, actualizar también el campo `actualizado` de la calculadora correspondiente.

## Probar en tu computadora

```
python3 -m http.server
```
y abrir http://localhost:8000
