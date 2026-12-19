import { getCollection } from "astro:content";
import {
  brand,
  colors,
  colorProportion,
  combinations,
  gradient,
  typefaces,
  typeScale,
  ditherPairs,
} from "../data/brand";

/**
 * Archivo de marca en texto plano, pensado para pegárselo a una IA.
 * Se genera desde src/data/brand.ts, así que nunca queda desactualizado.
 */
export const buildBrandMarkdown = async (site?: URL) => {
  const entries = (await getCollection("guide"))
    .filter((entry) => !entry.data.draft)
    .sort((a, b) => a.data.order - b.data.order);

  const base = site?.origin ?? "";

  const body = `# ${brand.legalName} — ${brand.tagline}

${brand.description}

Actualizado: ${brand.updated}
Contacto: ${brand.contact}

## Color

${colors.map((c) => `- ${c.name} — ${c.hex} · RGB ${c.rgb} · CMYK ${c.cmyk}. ${c.role}`).join("\n")}

Proporción en una pieza típica: ${colorProportion.map((p) => `${p.name} ${p.share}%`).join(", ")}.
Brasa nunca ocupa más de una décima parte de la pieza.

Combinaciones aprobadas:
${combinations.ok.map((c) => `- ${c.label} (${c.ratio}) — ${c.note}`).join("\n")}

Combinaciones prohibidas:
${combinations.avoid.map((c) => `- ${c.label} (${c.ratio}) — ${c.note}`).join("\n")}

Degradado de marca: ${gradient.stops.join(" → ")}. ${gradient.use}
CSS: ${gradient.css}

## Tipografía

${typefaces.map((f) => `- ${f.name} — ${f.role} Pesos: ${f.weights}. Alternativa: ${f.fallback}. ${f.url}`).join("\n")}

Jerarquía:
${typeScale.map((t) => `- ${t.level}: ${t.font} ${t.size} / interlineado ${t.line} / espaciado ${t.tracking} / ${t.weight}`).join("\n")}

## Ilustración

Tres técnicas, una por pieza: dither, palabra y caracteres.
Combinaciones de dither permitidas: ${ditherPairs.map((d) => d.label).join(", ")}.
Tramado ordenado (Bayer) por defecto; difuso (Floyd-Steinberg) solo para texturas de cerca.
Tamaño de pixel: 1% del lado más corto del formato, nunca menos de 4 px.\nEl logotipo completo nunca va encima de los pixeles. El isotipo solo, pequeño y en papel, sí, con el overlay negro, en una esquina y dentro del margen. Los titulares (papel, 48 px o más) sí, con overlay negro: 20% sobre toda la ilustración y degradado hasta 55% en la zona del texto. El texto de lectura nunca va sobre el dither.

## Iconografía

Phosphor Icons (licencia MIT), estilos Regular y Duotone; Fill solo para estados activos.
Nunca Thin, Light ni Bold. Tamaños: 16, 20, 24, 32 y 48 px.

## Lenguaje

Somos: cercanos, claros, entusiastas, creativos, honestos y seguros.
No somos: acartonados, burocráticos, presumidos, vagos ni improvisados.
Hablamos de tú. Orden del mensaje: qué resolvemos, cómo lo medimos, cómo se ve.
Evitamos: sinergia, soluciones integrales, apalancar, disruptivo, de clase mundial,
estimado cliente, por medio del presente, a la brevedad.

## Secciones de la guía

${entries.map((e) => `- ${e.data.title}: ${e.data.intro} ${base}/${e.id}`).join("\n")}
`;

  return body;
};
