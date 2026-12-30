import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import fs from "node:fs";

// Publication date of each post (from its front matter), used as <lastmod> in the sitemap.
const articlesDir = new URL("./src/pages/blog/articles/", import.meta.url);
const postDates = {};
for (const file of fs.readdirSync(articlesDir)) {
  if (!file.endsWith(".md")) continue;
  const text = fs.readFileSync(new URL(file, articlesDir), "utf8");
  const date = text.match(/^date:\s*(.+)$/m)?.[1]?.trim();
  const d = date ? new Date(date) : null;
  if (d && !Number.isNaN(d.getTime())) {
    const pad = (n) => String(n).padStart(2, "0");
    // Date only (YYYY-MM-DD), so the result does not depend on the machine's time zone.
    postDates[file.replace(/\.md$/, "")] = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
}

// https://astro.build/config
export default defineConfig({
  // The whole site is pre-built into plain files (served from Netlify's CDN, no server needed).
  output: "static",
  integrations: [
    sitemap({
      // The search page is not meant to be listed on Google.
      filter: (page) => !page.includes("/search/"),
      serialize(item) {
        const slug = item.url.match(/\/blog\/articles\/([^/]+)\/$/)?.[1];
        if (slug && postDates[slug]) item.lastmod = postDates[slug];
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  site: "https://kdl.or.id",
  base: "/",
  markdown: {
    shikiConfig: {
      theme: "one-dark-pro",
      // Enable word wrap to prevent horizontal scrolling
      wrap: true,
    },
  },
  trailingSlash: "always",
});
