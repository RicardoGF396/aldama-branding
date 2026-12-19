import { colors } from "../data/brand";

/** Los seis SVG del logotipo, leídos de public/ al construir el sitio. */
const logoFiles = import.meta.glob<string>("/public/brand/logo/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

export const logos = Object.entries(logoFiles)
  .map(([path, content]) => ({ name: path.split("/").pop()!, content }))
  .sort((a, b) => a.name.localeCompare(b.name));

const slug = (name: string) => name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Paleta como variables de CSS, generada desde src/data/brand.ts. */
export const colorsCss = `/* Aldama · paleta de color. Valores para pantalla (HEX/RGB). */
:root {
${colors.map((c) => `  --aldama-${slug(c.name)}: ${c.hex}; /* RGB ${c.rgb} · CMYK ${c.cmyk} · ${c.role} */`).join("\n")}
}
`;
