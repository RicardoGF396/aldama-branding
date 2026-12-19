import type { APIRoute } from "astro";
import { logos } from "../../lib/brand-files";
import { zip } from "../../lib/zip";

export const GET: APIRoute = () =>
  new Response(zip(logos.map((l) => ({ name: `logotipo/${l.name}`, content: l.content }))));
