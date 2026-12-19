import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const guide = defineCollection({
  loader: glob({ base: "./src/content/guide", pattern: "**/*.mdx" }),
  schema: z.object({
    title: z.string(),
    /** Frase corta bajo el título de la página. */
    intro: z.string(),
    /** Orden en el sidebar; se mantiene sincronizado con src/data/nav.ts */
    order: z.number(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { guide };
