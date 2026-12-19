# aldama-branding

Guía de identidad de Aldama Agency: logotipo, color, tipografía, layout,
fotografía, ilustración, iconografía, lenguaje, herramientas y recursos.

Hecha con [Astro](https://astro.build) + React y Tailwind CSS 4.

## Desarrollo

```sh
npm install
npx astro dev --background   # http://localhost:4321
npx astro dev stop
npm run build                # sitio estático en dist/
```

## Dónde está cada cosa

- `src/content/guide/*.mdx`: el texto de cada sección de la guía.
- `src/data/brand.ts`: colores, tipografías, escala y combinaciones. Es la fuente
  única; de aquí salen las páginas, `/brand.md` y el kit descargable.
- `src/components/brand/`: los bloques visuales (paleta, iconos, retícula,
  generador de dither, etc.).
- `src/lib/dither.ts`: el motor de dither de los heros y del generador.
- `public/brand/logo/`: los SVG originales del logotipo.

Descargas generadas al construir: `/brand/aldama-kit.zip`,
`/brand/aldama-logotipo.zip`, `/brand/aldama-colores.css` y `/brand.md`.
