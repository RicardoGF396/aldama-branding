import type { APIRoute } from "astro";
import { buildBrandMarkdown } from "../../lib/brand-markdown";
import { colorsCss, logos } from "../../lib/brand-files";
import { zip } from "../../lib/zip";

/** Todo el kit de marca en un solo archivo. */
export const GET: APIRoute = async ({ site }) =>
  new Response(
    zip([
      ...logos.map((l) => ({ name: `logotipo/${l.name}`, content: l.content })),
      { name: "aldama-colores.css", content: colorsCss },
      { name: "aldama-marca.md", content: await buildBrandMarkdown(site) },
    ]),
  );
