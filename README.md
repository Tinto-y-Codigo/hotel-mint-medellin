# MINT Medellín — sitio web

Sitio de seis páginas para **MINT Medellín**, apart-hotel en construcción en El Tesoro, El Poblado.

🔗 **Ver el sitio:** <https://bayronlondonoc.github.io/hotel-mint-medellin/>

## Qué es

HTML, CSS y JavaScript estáticos. **Sin build, sin npm, sin frameworks.** Se sube por FTP tal cual y funciona.

| Página | Contenido |
|---|---|
| `index.html` | Portada — hero, formatos, experiencias, ubicación |
| `apartamentos.html` | Los cuatro formatos (2, 3, 4 y 5 habitaciones) + tabla comparativa |
| `servicios.html` | Rooftop, apartamento, edificio, carta de concierge |
| `galeria.html` | 18 imágenes con filtros y lightbox |
| `ubicacion.html` | Distancias, mapa y cómo llegar |
| `contacto.html` | Formulario que arma el mensaje de WhatsApp + preguntas frecuentes |

## Ver en local

No requiere instalar nada más allá de [Node](https://nodejs.org):

```bash
node tools/serve.js 5179
```

Y abrir <http://localhost:5179>.

## Comprobar antes de publicar

```bash
node tools/verify.js
```

Revisa las seis páginas: enlaces rotos, imágenes que no existen, `alt` faltantes, orden de scripts, cache-busters y un único `<h1>` por página.

## Publicar

Subir todo el contenido de la carpeta a `public_html/` — **incluido el `.htaccess`**, que trae compresión y cacheo.

Cada hoja de estilo, script e imagen lleva `?v=20260916` para que los visitantes no vean versiones viejas al actualizar. **Si editás `styles.css` o `main.js`, cambiá esa fecha en los seis HTML** o el navegador seguirá sirviendo la copia antigua.

## Datos por confirmar

Algunas cifras son estimaciones razonables, no datos oficiales del hotel: áreas en m², capacidades, número de baños, tarifas, fecha de apertura, coordenadas exactas, horarios y políticas de mascotas / cancelación / pago. Están listadas en [`design-system.json`](design-system.json) bajo `placeholders_por_confirmar`. **Hay que reemplazarlas antes de que el sitio salga a producción.**

Las imágenes de los apartamentos son renders del proyecto en construcción, señalados como tales en el sitio.

## Créditos

15 imágenes son renders propios de MINT Medellín. Tres son de repositorios libres (Openverse y Wikimedia Commons) y están acreditadas con autor y licencia en el pie de cada página; el detalle está en [`assets/credits.json`](assets/credits.json). El mapa usa OpenStreetMap con su atribución ODbL.

Tipografías: Cormorant Garamond, Jost y JetBrains Mono (Google Fonts, licencia OFL 1.1). Animaciones con GSAP 3.13.

---

*Esta copia en GitHub Pages es una vista previa. Las etiquetas `canonical` de cada página apuntan a `mintmedellin.com`, así que no compite con el sitio oficial en los buscadores.*
