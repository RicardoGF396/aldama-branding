/**
 * El banner de cada página: un patrón de dither y una combinación de colores
 * de la marca. Las parejas de dos colores son las aprobadas en Ilustración
 * (ditherPairs); las de tres o más siguen el orden de la paleta, de ciruela a
 * durazno. Todas arrancan en un oscuro para que el titular en papel, con su
 * overlay, se lea.
 */
import type { PatternName } from "../lib/dither";

const C = "#2D0820"; // ciruela
const P = "#F7F2EE"; // papel
const B = "#FF5533"; // brasa
const V = "#6A1440"; // vino
const R = "#FF8FB5"; // rosa
const D = "#FFC39A"; // durazno

export type HeroStyle = { pattern: PatternName; ramp: string[] };

export const heroes: Record<string, HeroStyle> = {
  introduccion: { pattern: "bruma", ramp: [C, V, B, R, D] },
  estrategia: { pattern: "remolino", ramp: [C, V, R] },
  logotipo: { pattern: "diagonal", ramp: [C, P] },
  color: { pattern: "anillos", ramp: [C, V, B, R, D] },
  tipografia: { pattern: "ondas", ramp: [C, R] },
  movimiento: { pattern: "diagonal", ramp: [C, V, B, R, D] },
  layout: { pattern: "rejilla", ramp: [V, B] },
  fotografia: { pattern: "horizonte", ramp: [C, V, B, D] },
  aplicaciones: { pattern: "horizonte", ramp: [C, V, R] },
  ilustracion: { pattern: "bruma", ramp: [B, D] },
  iconografia: { pattern: "rejilla", ramp: [C, B, D] },
  lenguaje: { pattern: "ondas", ramp: [C, V, B] },
  herramientas: { pattern: "remolino", ramp: [V, R, D] },
  recursos: { pattern: "anillos", ramp: [C, V, R, D] },
};

export const heroFor = (slug: string): HeroStyle => heroes[slug] ?? heroes.introduccion;
