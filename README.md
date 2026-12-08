# Charton Perú — Sitio web (HTML, CSS y JS)

Sitio estático generado a partir del diseño del lienzo. No necesita compilación: abre `index.html` o súbelo tal cual a cualquier hosting.

## Estructura

```
index.html        Inicio (hero, colecciones, más vendidos, ofertas, reseñas, blog, quiénes somos, pop-up)
catalogo.html     Catálogo Mujer / Hombre con filtros y orden (acepta ?g=mujer o ?g=hombre)
blog.html         Blog con filtro por tema
nosotros.html     Quiénes somos, valores, línea de tiempo y visítanos
resenas.html      Muro de reseñas filtrable y formulario con estrellas
carrito.html      Carrito con pasos, entrega, resumen y recomendados
assets/css/styles.css   Todos los estilos (variables de color y tipografía al inicio)
assets/js/data.js       Productos, artículos, reseñas e historia (reemplazar por tu API)
assets/js/app.js        Toda la interacción
assets/vendor/          GSAP 3 + ScrollTrigger (animaciones de scroll)
assets/img/             Fotos y productos
```

## Qué hace el JavaScript (app.js)

- **Header:** megamenú Mujer/Hombre, buscador con resultados en vivo, menú móvil y carrito lateral.
- **Carrito:** se guarda en `localStorage` (`charton_cart`) y se comparte entre páginas. El contador del header, el carrito lateral y `carrito.html` usan los mismos datos. Viene con 2 productos de ejemplo: bórralos en `Cart.items` si quieres que empiece vacío.
- **Hero:** slider automático cada 6 s (cámbialo con `data-seconds` en `.hero`). Se pausa al pasar el mouse.
- **Más vendidos:** carrusel que se arrastra con mouse o dedo, con flechas y filtro Todos/Mujer/Hombre.
- **WhatsApp multiagente:** el número está en `data.js` (`whatsapp`). Los mensajes de cada área están en los atributos `data-wa-text`.
- **Pop-up:** aparece 1,5 s después de cargar (`data-delay`). Con `data-once="true"` en `.popup` se muestra una sola vez por visitante. Ahora está en `false` (aparece en cada recarga, como pediste).
- **Animaciones:** GSAP + ScrollTrigger. Se activan con atributos `data-anim` (`stagger`, `reveal`, `parallax`, `float`, `fade`, `track`). Si GSAP no carga, todo se ve normal. Se respeta "reducir movimiento" del sistema.
- **Indicador lateral (Inicio):** se arma solo con las secciones que tienen `data-nav-label`. Se oculta en pantallas de menos de 1360 px.

## Pasarlo a Laravel

- El header, el footer, el WhatsApp y el pop-up se repiten igual en cada página: conviértelos en componentes Blade (`<x-header active="blog" />`, etc.).
- `data.js` → sustituir por datos del controlador (`@json($productos)`) o un endpoint.
- Carrito → hoy usa `localStorage`. Para pagos reales, sincronízalo con la sesión o la base de datos antes del checkout (Culqi).
- Formularios (boletín, pop-up, reseñas, cupón) → solo tienen la parte visual; falta conectar el `submit` a tus rutas.

## Pendientes de contenido (marcados con [ ])

- Condiciones y costo de envío, monto de envío gratis, política de cambios.
- Horario de atención y números de WhatsApp de Ventas Hombre, Por mayor y Postventa.
- Historia de la marca, años de la línea de tiempo y texto de "Hechas para durar".
- Reseñas reales (texto, nombre, calificación promedio y cantidad).
- Código de descuento del pop-up (`[CÓDIGO]`), razón social y RUC del footer.
- Mapa de Google Maps en `nosotros.html` (reemplazar el bloque `.visit__map`).
- Enlaces de redes sociales y del libro de reclamaciones.

## Imágenes

Las fotos se tomaron de chartonperu.com en resolución media (fotos de ambiente a 1400–1780 px, productos a 400 px). Para producción, reemplázalas por los archivos originales en alta resolución con los mismos nombres.

## Tipografías y licencias

- Archivo, Open Sans y JetBrains Mono se cargan desde Google Fonts.
- GSAP y ScrollTrigger son gratuitos, incluido el uso comercial.
