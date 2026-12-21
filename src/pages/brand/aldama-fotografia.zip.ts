import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { zip } from "../../lib/zip";

/**
 * Biblioteca de fotografía: las fotos originales (src/assets/fotografia) y el
 * video de referencia, tal cual, sin recomprimir.
 */
const photos = import.meta.glob("/src/assets/fotografia/*.{avif,jpg,jpeg,png,webp}", {
  query: "?url",
  import: "default",
  eager: true,
});

export const GET: APIRoute = () => {
  const root = process.cwd();
  const files = [
    ...Object.keys(photos).map((path) => ({
      name: `fotografia/${path.split("/").pop()}`,
      content: new Uint8Array(readFileSync(root + path)),
    })),
    { name: "fotografia/sierra-luz.mp4", content: new Uint8Array(readFileSync(`${root}/public/brand/fotos/sierra-luz.mp4`)) },
  ];
  return new Response(zip(files), { headers: { "Content-Type": "application/zip" } });
};
