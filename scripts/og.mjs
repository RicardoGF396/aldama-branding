/**
 * Genera las imágenes para compartir (public/og/*.png) desde la plantilla
 * /og/[slug] del servidor de desarrollo, con Chrome sin interfaz.
 * Uso: con `astro dev` corriendo, `npm run og`.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = process.env.OG_BASE ?? "http://localhost:4321";

const slugs = [
  "portada",
  ...readdirSync("src/content/guide")
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((f) => f.replace(/\.mdx?$/, "")),
];

mkdirSync("public/og", { recursive: true });

for (const slug of slugs) {
  const out = resolve("public/og", `${slug}.png`);
  execFileSync(CHROME, [
    "--headless=new",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1200,630",
    "--virtual-time-budget=6000",
    `--screenshot=${out}`,
    `${BASE}/og/${slug}`,
  ], { stdio: "ignore" });
  console.log("✓", out);
}
