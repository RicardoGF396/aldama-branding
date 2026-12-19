/**
 * Fuente única de verdad de la identidad de Aldama Agency.
 *
 * Los valores vienen del documento de marca. Todo lo que se ve en la guía y el
 * archivo /brand.md se generan desde aquí: cambia un valor y cambia en todos lados.
 */

export const brand = {
  name: "Aldama",
  legalName: "Aldama Agency",
  tagline: "Guía de identidad",
  description:
    "Aldama es una agencia de diseño y desarrollo de software en León, Guanajuato. Creamos soluciones a la medida donde hasta el más pequeño pixel cuenta, y medimos e iteramos para ofrecer la mejor calidad posible.",
  updated: "2026-12-18",
  contact: "hola@aldama.agency", // TODO(aldama): confirmar correo real
} as const;

export type Color = {
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  role: string;
};

export const colors: Color[] = [
  {
    name: "Ciruela",
    hex: "#2D0820",
    rgb: "45, 8, 32",
    cmyk: "0, 82, 29, 82",
    role: "Color principal: logotipo, texto y fondos oscuros.",
  },
  {
    name: "Papel",
    hex: "#F7F2EE",
    rgb: "247, 242, 238",
    cmyk: "0, 2, 4, 3",
    role: "Fondo claro y texto sobre fondos oscuros.",
  },
  {
    name: "Brasa",
    hex: "#FF5533",
    rgb: "255, 85, 51",
    cmyk: "0, 67, 80, 0",
    role: "Acento: botones, enlaces y datos que deben resaltar.",
  },
  {
    name: "Vino",
    hex: "#6A1440",
    rgb: "106, 20, 64",
    cmyk: "0, 81, 40, 58",
    role: "Fondo oscuro secundario.",
  },
  {
    name: "Rosa",
    hex: "#FF8FB5",
    rgb: "255, 143, 181",
    cmyk: "0, 44, 29, 0",
    role: "Apoyo y degradado.",
  },
  {
    name: "Durazno",
    hex: "#FFC39A",
    rgb: "255, 195, 154",
    cmyk: "0, 24, 40, 0",
    role: "Apoyo y degradado.",
  },
];

/** Proporción en una pieza típica. Brasa nunca pasa de una décima parte. */
export const colorProportion = [
  { name: "Papel", hex: "#F7F2EE", share: 50 },
  { name: "Ciruela", hex: "#2D0820", share: 30 },
  { name: "Brasa", hex: "#FF5533", share: 8 },
  { name: "Vino", hex: "#6A1440", share: 6 },
  { name: "Rosa", hex: "#FF8FB5", share: 3 },
  { name: "Durazno", hex: "#FFC39A", share: 3 },
];

export type Combination = {
  label: string;
  bg: string;
  fg: string;
  /** Razón de contraste declarada en el documento de marca. */
  ratio: string;
  note: string;
};

export const combinations: { ok: Combination[]; avoid: Combination[] } = {
  ok: [
    { label: "Papel sobre ciruela", bg: "#2D0820", fg: "#F7F2EE", ratio: "16.2:1", note: "Sirve para todo, incluido el texto pequeño." },
    { label: "Ciruela sobre papel", bg: "#F7F2EE", fg: "#2D0820", ratio: "16.2:1", note: "Sirve para todo, incluido el texto pequeño." },
    { label: "Papel sobre vino", bg: "#6A1440", fg: "#F7F2EE", ratio: "10.6:1", note: "Texto de cualquier tamaño." },
    { label: "Ciruela sobre durazno", bg: "#FFC39A", fg: "#2D0820", ratio: "11.6:1", note: "Texto de cualquier tamaño." },
    { label: "Ciruela sobre rosa", bg: "#FF8FB5", fg: "#2D0820", ratio: "8.4:1", note: "Texto de cualquier tamaño." },
    { label: "Ciruela sobre brasa", bg: "#FF5533", fg: "#2D0820", ratio: "5.7:1", note: "Texto y botones. En un botón brasa, el texto va en ciruela." },
  ],
  avoid: [
    { label: "Brasa sobre papel", bg: "#F7F2EE", fg: "#FF5533", ratio: "2.9:1", note: "No se lee, ni siquiera en títulos." },
    { label: "Papel sobre brasa", bg: "#FF5533", fg: "#F7F2EE", ratio: "2.9:1", note: "No se lee, ni siquiera en títulos." },
    { label: "Rosa sobre papel", bg: "#F7F2EE", fg: "#FF8FB5", ratio: "—", note: "Casi no hay contraste." },
    { label: "Ciruela sobre vino", bg: "#6A1440", fg: "#2D0820", ratio: "1.5:1", note: "Dos oscuros que se funden." },
    { label: "Vino sobre ciruela", bg: "#2D0820", fg: "#6A1440", ratio: "1.5:1", note: "Dos oscuros que se funden." },
    { label: "Brasa sobre rosa", bg: "#FF8FB5", fg: "#FF5533", ratio: "—", note: "Se pierden entre sí." },
  ],
};

/** Degradado de marca: ciruela → vino → rosa → durazno. */
export const gradient = {
  stops: ["#2D0820", "#6A1440", "#FF8FB5", "#FFC39A"],
  css: "linear-gradient(135deg, #2D0820 0%, #6A1440 40%, #FF8FB5 75%, #FFC39A 100%)",
  use: "Portadas, banners y fondos grandes. Nunca dentro del logotipo ni detrás de texto pequeño.",
};

export type Typeface = {
  name: string;
  role: string;
  stack: string;
  weights: string;
  fallback: string;
  url: string;
};

export const typefaces: Typeface[] = [
  {
    name: "Newsreader",
    role: "Títulos, frases destacadas, citas y números grandes.",
    stack: '"Newsreader", Georgia, serif',
    weights: "Regular 400, Medium 500, itálica para énfasis",
    fallback: "Georgia",
    url: "https://fonts.google.com/specimen/Newsreader",
  },
  {
    name: "Inter",
    role: "Párrafos, interfaces, botones, menús, etiquetas, tablas y formularios.",
    stack: '"Inter", system-ui, sans-serif',
    weights: "Regular 400, Medium 500, SemiBold 600",
    fallback: "Arial",
    url: "https://fonts.google.com/specimen/Inter",
  },
];

export type TypeLevel = {
  level: string;
  font: string;
  size: string;
  line: string;
  tracking: string;
  weight: string;
};

/** Jerarquía: primero el tamaño, después el peso. Solo estos niveles. */
export const typeScale: TypeLevel[] = [
  { level: "Display", font: "Newsreader", size: "64 px", line: "1.05", tracking: "-2%", weight: "Medium" },
  { level: "Título", font: "Newsreader", size: "48 px", line: "1.1", tracking: "-2%", weight: "Medium" },
  { level: "Subtítulo", font: "Newsreader", size: "32 px", line: "1.2", tracking: "-1%", weight: "Regular" },
  { level: "Encabezado", font: "Inter", size: "20 px", line: "1.3", tracking: "-1%", weight: "SemiBold" },
  { level: "Cuerpo", font: "Inter", size: "16 px", line: "1.5", tracking: "0%", weight: "Regular" },
  { level: "Cuerpo chico", font: "Inter", size: "14 px", line: "1.5", tracking: "0%", weight: "Regular" },
  { level: "Etiqueta", font: "Inter", size: "12 px", line: "1.4", tracking: "+4%", weight: "Medium, mayúsculas" },
];

/** Combinaciones aprobadas para dither (Ilustración y el generador). */
export const ditherPairs = [
  { label: "Durazno sobre brasa", bg: "#FF5533", fg: "#FFC39A" },
  { label: "Papel sobre ciruela", bg: "#2D0820", fg: "#F7F2EE" },
  { label: "Brasa sobre vino", bg: "#6A1440", fg: "#FF5533" },
  { label: "Rosa sobre ciruela", bg: "#2D0820", fg: "#FF8FB5" },
  { label: "Ciruela sobre durazno", bg: "#FFC39A", fg: "#2D0820" },
  { label: "Vino sobre papel", bg: "#F7F2EE", fg: "#6A1440" },
];
