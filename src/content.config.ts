import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";

// No schema on purpose: frontmatter is trusted as-is.
const posts = defineCollection({
  loader: glob({ base: "./content/posts", pattern: "*/index.mdx" }),
});

export const collections = { posts };
