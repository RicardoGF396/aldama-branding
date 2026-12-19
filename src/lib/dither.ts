/**
 * Motor de dither de Aldama.
 *
 * Sigue las reglas de Ilustración del manual:
 * - cada pixel es un cuadrado de un color plano de la paleta;
 * - la mezcla sale de la densidad de pixeles (tramado ordenado Bayer), nunca de un degradado;
 * - tamaño de pixel: 1% del lado más corto, nunca menos de 4 px.
 *
 * Lo comparten el hero de cada página y, más adelante, el generador de dither.
 */

/** Recorrido completo de la paleta, en el orden del manual. */
export const RAMP = ["#2D0820", "#6A1440", "#FF5533", "#FF8FB5", "#FFC39A"];

const BAYER_8 = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

export const bayer = (x: number, y: number) => BAYER_8[(y & 7) * 8 + (x & 7)];

export const pixelSizeFor = (width: number, height: number) =>
  Math.max(4, Math.round(Math.min(width, height) * 0.01));

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};

/** PRNG determinista para que cada página tenga siempre el mismo dibujo. */
export const seeded = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
};

export const hashString = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export type FieldParams = {
  f: [number, number, number, number];
  p: [number, number, number, number];
  warp: number;
  bias: number;
};

export const fieldParams = (seed: number): FieldParams => {
  const rand = seeded(seed);
  return {
    f: [1.6 + rand() * 1.6, 1.2 + rand() * 1.8, 2.2 + rand() * 2, 0.8 + rand() * 1.2],
    p: [rand() * 6.28, rand() * 6.28, rand() * 6.28, rand() * 6.28],
    warp: 0.9 + rand() * 0.9,
    bias: -0.05 + rand() * 0.15,
  };
};

/**
 * Campo orgánico con deformación de dominio: manchas suaves, como bruma o
 * montañas vistas de lejos. Devuelve un valor en [0, 1].
 */
export const field = (u: number, v: number, t: number, k: FieldParams) => {
  const wx = u + k.warp * 0.35 * Math.sin(v * k.f[1] * 3.1 + k.p[0] + t * 0.6);
  const wy = v + k.warp * 0.35 * Math.sin(u * k.f[0] * 2.7 + k.p[1] - t * 0.5);
  let n =
    Math.sin(wx * k.f[0] * 3.2 + k.p[2] + t) * 0.5 +
    Math.sin(wy * k.f[1] * 3.6 + k.p[3] - t * 0.8) * 0.35 +
    Math.sin((wx + wy) * k.f[2] * 2.1 + t * 0.4) * 0.25 +
    Math.sin((wx - wy) * k.f[3] * 4.3 - t * 0.3) * 0.15;
  n = n / 1.25;
  return Math.min(1, Math.max(0, 0.5 + 0.5 * n + k.bias));
};

/**
 * Pinta el campo en un ImageData de `cols × rows` pixeles de marca.
 * `mask(u, v)` en [0, 1] apaga el dibujo hacia ciruela sólido: así el texto
 * queda sobre una zona tranquila y nunca encima de los pixeles.
 */
export const paint = (
  image: ImageData,
  cols: number,
  rows: number,
  t: number,
  params: FieldParams,
  ramp: string[] = RAMP,
  mask?: (u: number, v: number) => number,
) => {
  const colors = ramp.map(hexToRgb);
  const steps = colors.length - 1;
  const aspect = cols / rows;
  const data = image.data;

  for (let y = 0; y < rows; y++) {
    const v = y / rows;
    for (let x = 0; x < cols; x++) {
      const u = (x / cols) * aspect;
      // Curva hacia lo oscuro: ciruela y vino dominan, durazno es el brillo.
      let value = Math.pow(field(u, v, t, params), 1.55);
      if (mask) value *= mask(x / cols, v);
      const scaled = value * steps;
      const base = Math.floor(scaled);
      const frac = scaled - base;
      const index = Math.min(steps, frac > bayer(x, y) ? base + 1 : base);
      const [r, g, b] = colors[index];
      const o = (y * cols + x) * 4;
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
      data[o + 3] = 255;
    }
  }
};
