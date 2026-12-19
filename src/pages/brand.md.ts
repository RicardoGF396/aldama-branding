import type { APIRoute } from "astro";
import { buildBrandMarkdown } from "../lib/brand-markdown";

/** Archivo de marca en texto plano, pensado para pegárselo a una IA. */
export const GET: APIRoute = async ({ site }) =>
  new Response(await buildBrandMarkdown(site), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
