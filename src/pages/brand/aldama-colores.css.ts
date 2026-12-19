import type { APIRoute } from "astro";
import { colorsCss } from "../../lib/brand-files";

export const GET: APIRoute = () =>
  new Response(colorsCss, { headers: { "Content-Type": "text/css; charset=utf-8" } });
