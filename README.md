# Pay Mex

Demo web de la app Pay Mex: banco digital, créditos de materiales e importación
desde China, Bangladesh y Vietnam pa' vender el 24 de diciembre de 2026.

Sin dependencias ni build: HTML, CSS y JavaScript puro.

## Correr

Abre `index.html` en el navegador, o levanta un servidor local:

```bash
npm start
```

Luego entra a http://localhost:8080.

## Pruebas

```bash
npm test
```

## Estructura

- `index.html` — página: teléfono con la app, frases, estadísticas, video y pilares.
- `styles.css` — estilos de la página y de la app.
- `src/logic.js` — lógica pura (precios, volumen, carrito, margen, crédito). Con pruebas.
- `src/data.js` — catálogo, promos, frases y textos.
- `src/views.js` — pantallas: Inicio, Detalle, Tendencias, Créditos, Guardados, Carrito.
- `src/app.js` — estado, eventos, deslizar tarjetas, calculadora de crédito.
- `src/art.js`, `src/icons.js` — ilustraciones e íconos SVG.
- `assets/paymex-demo.mp4` — video demo de la app.

Montos, tasas y márgenes son ilustrativos.
