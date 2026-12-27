import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

import netlify from '@astrojs/netlify';


// https://astro.build/config
export default defineConfig({
  adapter: netlify(),
  output: "server",
  integrations: [sitemap()],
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
