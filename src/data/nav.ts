/** Secciones de la guía, en el orden del documento de marca. */
export type NavItem = { slug: string; title: string; summary: string };

export const nav: NavItem[] = [
  { slug: "introduccion", title: "Introducción", summary: "Quiénes somos, qué defendemos y cómo usar esta guía." },
  { slug: "estrategia", title: "Estrategia", summary: "Misión y qué significa la marca Aldama." },
  { slug: "logotipo", title: "Logotipo", summary: "Construcción, versiones, espacio libre y mal uso." },
  { slug: "color", title: "Color", summary: "Paleta, proporción, combinaciones, degradado y modos de color." },
  { slug: "tipografia", title: "Tipografía", summary: "Newsreader e Inter, jerarquía y reglas de uso." },
  { slug: "movimiento", title: "Movimiento", summary: "Curvas, duraciones y cómo respira el dither." },
  { slug: "layout", title: "Layout", summary: "Retícula de seis columnas, márgenes y composiciones." },
  { slug: "fotografia", title: "Fotografía", summary: "Naturaleza en luz cálida: principios, temas y tratamiento." },
  { slug: "aplicaciones", title: "Aplicaciones", summary: "Redes, íconos, firma de correo, presentaciones e impresos." },
  { slug: "ilustracion", title: "Ilustración", summary: "Dither, palabra y caracteres: las tres técnicas." },
  { slug: "iconografia", title: "Iconografía", summary: "Phosphor Icons: estilos, tamaños y principios." },
  { slug: "lenguaje", title: "Lenguaje", summary: "Voz, tono por momento y cómo escribimos." },
  { slug: "herramientas", title: "Herramientas", summary: "El generador de dither y lo que viene después." },
  { slug: "recursos", title: "Recursos", summary: "Archivos, descargas y a quién preguntar." },
];

export const navIndex = (slug: string) => nav.findIndex((item) => item.slug === slug);
