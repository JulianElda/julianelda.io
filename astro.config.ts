import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import svelte from "@astrojs/svelte";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { rehypeExternalLinks } from "./src/lib/markdown.utils";
import { SITE_URL } from "./src/lib/site.constants";

export default defineConfig({
  // Every page is static. The adapter is here for the redirects: without it,
  // Astro writes HTML refresh pages instead of real status codes.
  adapter: vercel(),
  devToolbar: { enabled: false },
  integrations: [svelte(), mdx()],
  markdown: {
    // Astro's default Markdown engine does not run rehype plugins.
    processor: unified({ rehypePlugins: [rehypeExternalLinks] }),
    shikiConfig: { themes: { dark: "ayu-mirage", light: "ayu-light" } },
  },
  prefetch: { prefetchAll: true },
  redirects: {
    "/": { destination: "/home", status: 307 },
    "/contact": { destination: "/home", status: 308 },
  },
  server: { port: 5173 },
  site: SITE_URL,
  trailingSlash: "never",
  vite: { plugins: [tailwindcss()] },
});
