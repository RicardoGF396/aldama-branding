/**
 * Primer cuadro del dither, dibujado en build como PNG indexado.
 * El hero lo usa de fondo para que el banner nunca se vea vacío mientras
 * carga el canvas animado. Solo corre en el servidor (usa node:zlib).
 */
import { deflateSync } from "node:zlib";
import { RAMP, fieldParams, hashString, paint, patterns, type PatternName } from "./dither";

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes: Uint8Array) => {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type: string, data: Uint8Array) => {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
};

/** El mismo instante con el que arranca DitherCanvas para esa semilla. */
export const firstFrameTime = (seed: string) => ((hashString(seed) % 10000) / 1000) * 0.08;

/**
 * Dibuja `cols × rows` celdas (el campo se ancla a la altura, así que un
 * póster ancho alineado a la izquierda coincide con el canvas en cualquier
 * proporción) y lo devuelve como data URI.
 */
export const ditherPoster = (
  seed: string,
  { ramp = RAMP, pattern = "bruma" }: { ramp?: string[]; pattern?: PatternName } = {},
  cols = 400,
  rows = 100,
) => {
  const data = new Uint8ClampedArray(cols * rows * 4);
  paint({ data, width: cols, height: rows } as ImageData, cols, rows, firstFrameTime(seed), fieldParams(hashString(seed)), ramp, undefined, patterns[pattern]);

  const rgb = ramp.map((hex) => parseInt(hex.slice(1), 16));
  const raw = new Uint8Array(rows * (cols + 1));
  for (let y = 0; y < rows; y++) {
    raw[y * (cols + 1)] = 0; // filtro: ninguno
    for (let x = 0; x < cols; x++) {
      const o = (y * cols + x) * 4;
      const value = (data[o] << 16) | (data[o + 1] << 8) | data[o + 2];
      raw[y * (cols + 1) + 1 + x] = Math.max(0, rgb.indexOf(value));
    }
  }

  const header = new Uint8Array(13);
  const hv = new DataView(header.buffer);
  hv.setUint32(0, cols);
  hv.setUint32(4, rows);
  header.set([8, 3, 0, 0, 0], 8); // 8 bits, paleta

  const palette = new Uint8Array(rgb.length * 3);
  rgb.forEach((c, i) => palette.set([(c >> 16) & 255, (c >> 8) & 255, c & 255], i * 3));

  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("PLTE", palette),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array()),
  ];
  return `data:image/png;base64,${Buffer.concat(parts).toString("base64")}`;
};
