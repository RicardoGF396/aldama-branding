/**
 * Plugin de hast para Sätteri (el procesador de Markdown de Astro 7).
 *
 * Convierte el contenido plano de cada página en filas al estilo de la guía:
 * cada <h2> abre una fila; su título va a la izquierda y lo que sigue, a la
 * derecha. Los componentes visuales (paletas, logos, tablas) ocupan todo el
 * ancho debajo del texto. Así el MDX se sigue escribiendo como texto normal.
 */

/** Componentes que viven en la columna de texto, no a todo lo ancho. */
const BODY_COMPONENTS = new Set(["Points", "Note", "DoDont", "Quote"]);

const isWhitespace = (node) => node.type === "text" && !node.value.trim();
const isEsm = (node) => node.type === "mdxjsEsm";
const isH2 = (node) => node.type === "element" && node.tagName === "h2";

const isWide = (node) =>
  (node.type === "mdxJsxFlowElement" && !BODY_COMPONENTS.has(node.name)) ||
  (node.type === "element" && node.tagName === "table");

const el = (tagName, className, children) => ({
  type: "element",
  tagName,
  properties: { className },
  children,
});

const withClass = (node, ...classes) => {
  if (node.type !== "element") return el("div", classes, [node]);
  const existing = node.properties?.className ?? [];
  return {
    ...node,
    properties: {
      ...node.properties,
      className: [...(Array.isArray(existing) ? existing : [existing]), ...classes],
    },
  };
};

export function rowsPlugin() {
  return {
    name: "aldama-rows",
    after(root, ctx) {
      // Solo el contenido de la guía; nada de esto aplica a otros Markdown.
      if (!root.children.some(isH2)) return;

      const head = [];
      const rows = [];
      let current = null;

      for (const node of root.children) {
        if (isEsm(node)) {
          head.push(node);
          continue;
        }
        if (isWhitespace(node)) continue;

        if (isH2(node)) {
          current = { lead: false, children: [withClass(node, "g-label", "reveal")] };
          rows.push(current);
          continue;
        }

        if (!current) {
          current = { lead: true, children: [] };
          rows.push(current);
        }
        current.children.push(
          isWide(node) ? el("div", ["g-wide", "reveal"], [node]) : withClass(node, "reveal"),
        );
      }

      ctx.setField(root, "children", [
        ...head,
        ...rows.map((row) => el("section", row.lead ? ["g-row", "g-lead"] : ["g-row"], row.children)),
      ]);
    },
  };
}
