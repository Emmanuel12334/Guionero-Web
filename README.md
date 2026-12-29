# Página web de Guionero

Página de presentación de [Guionero](https://emmanuel12334.github.io/Guionero-App/), el editor de guiones gratis para YouTubers y escritores. Se publica en <https://emmanuel12334.github.io/Guionero-Web/>.

Es un sitio estático: no hay que compilar nada. GitHub Pages publica la rama `main`, carpeta raíz.

## Archivos

- `index.html`, `estilos.css`, `pagina.js`: la página.
- `privacidad.html`: qué guarda Guionero, dónde y quién puede verlo. Hay que actualizarla si la aplicación empieza a guardar otra cosa.
- `assets/`: capturas reales de la aplicación, icono, imagen para compartir (`compartir.png`) y tipografías (Mona Sans y Courier Prime, con sus licencias).
- `sw.js`: pide siempre la versión nueva y guarda una copia para cuando no hay conexión.

## Qué tiene de especial

- **La hoja de la portada se puede usar:** lo que escribes sale en el teleprompter y cambia la duración, con el mismo ritmo que la aplicación (150 palabras por minuto). «Copiar y seguir en Guionero» copia el texto como el gancho de un guion de YouTube para pegarlo en la aplicación.
- **La página se reproduce como un video:** la barra de abajo tiene un capítulo por sección (`data-capitulo`), el tiempo que dura leída en voz alta y un botón que la va pasando sola.

## Al cambiar algo

- Si cambias `estilos.css` o `pagina.js`, cambia también el número `?v=` en `index.html` y `privacidad.html`.
- Si la aplicación cambia de aspecto, renueva las capturas de `assets/`.
