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

export type Pattern = (u: number, v: number, t: number, k: FieldParams) => number;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Patrones del dither. Todos devuelven un valor en [0, 1] y se anclan a la
 * altura (u va de 0 a la proporción del formato), así el dibujo no se
 * deforma al cambiar de tamaño.
 */
export const patterns = {
  /** Manchas suaves, como bruma o montañas vistas de lejos. */
  bruma: field,
  /** Bandas horizontales que ondulan. */
  ondas: (u, v, t, k) => {
    const w =
      v +
      0.12 * Math.sin(u * k.f[0] * 2.2 + k.p[0] + t * 0.7) +
      0.05 * Math.sin(u * k.f[2] * 5.3 - t * 0.4 + k.p[2]);
    const n = Math.sin(w * k.f[1] * 8 + k.p[1] + t * 0.5) * 0.75 + Math.sin(u * k.f[3] * 1.7 - t * 0.3) * 0.25;
    return clamp01(0.5 + 0.5 * n + k.bias);
  },
  /** Anillos que salen de un punto a la derecha. */
  anillos: (u, v, t, k) => {
    const dx = u - (1.1 + (k.p[0] % 1) * 0.5);
    const dy = v - (0.35 + (k.p[1] % 1) * 0.3);
    const d = Math.hypot(dx, dy) + 0.05 * Math.sin(Math.atan2(dy, dx) * 4 + k.p[2] + t * 0.5);
    const n = Math.sin(d * k.f[0] * 9 - t * 1.1 + k.p[3]) * 0.8 + Math.sin(d * 3 - t * 0.4) * 0.2;
    return clamp01(0.5 + 0.5 * n + k.bias);
  },
  /** Franjas en diagonal con una curva lenta. */
  diagonal: (u, v, t, k) => {
    const s = u * 0.9 + v * 0.75 + 0.18 * Math.sin(v * k.f[0] * 3 + u * 0.8 + t * 0.6 + k.p[0]);
    const n = Math.sin(s * k.f[1] * 6.5 + t * 0.45 + k.p[1]) * 0.8 + Math.sin((u - v) * k.f[2] * 2 - t * 0.3) * 0.2;
    return clamp01(0.5 + 0.5 * n + k.bias);
  },
  /** Capas de cerros con el cielo encendido en el horizonte. */
  horizonte: (u, v, t, k) => {
    let ground = 0;
    let first = 1;
    for (let i = 0; i < 4; i++) {
      const ridge =
        0.34 + i * 0.16 +
        0.07 * Math.sin(u * k.f[i] * 2.4 + k.p[i] + t * 0.15 * (i + 1)) +
        0.03 * Math.sin(u * k.f[(i + 1) % 4] * 6.1 + k.p[(i + 2) % 4]);
      if (i === 0) first = ridge;
      if (v > ridge) ground = i + 1;
    }
    if (ground === 0) {
      // Cielo: oscuro arriba, más luz cerca del horizonte.
      const glow = smooth(0, first, v);
      return clamp01(0.15 + 0.8 * glow + 0.08 * Math.sin(u * 3 + t * 0.3));
    }
    return clamp01(0.78 - ground * 0.17 + 0.06 * Math.sin(u * k.f[2] * 9 + v * 7 + t * 0.4));
  },
  /** Remolino que gira alrededor de un punto. */
  remolino: (u, v, t, k) => {
    const dx = u - (0.9 + (k.p[2] % 1) * 0.6);
    const dy = v - 0.5;
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const n = Math.sin(a * 3 + d * k.f[0] * 7 - t * 0.8 + k.p[0]) * 0.7 + Math.sin(d * k.f[1] * 3 + t * 0.3) * 0.3;
    return clamp01(0.5 + 0.5 * n * (0.4 + smooth(0, 0.6, d)) + k.bias);
  },
  /** Cuadrícula suave, como un tablero que respira. */
  rejilla: (u, v, t, k) => {
    const n =
      Math.sin(u * k.f[0] * 5 + t * 0.5 + k.p[0]) * Math.sin(v * k.f[1] * 5 - t * 0.4 + k.p[1]) * 0.75 +
      Math.sin((u + v) * k.f[2] * 1.6 + t * 0.3) * 0.25;
    return clamp01(0.5 + 0.5 * n + k.bias);
  },
} satisfies Record<string, Pattern>;

export type PatternName = keyof typeof patterns;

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
  pattern: Pattern = field,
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
      let value = Math.pow(pattern(u, v, t, params), 1.55);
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
