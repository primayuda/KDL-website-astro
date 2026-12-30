import type { MarkdownInstance } from "astro";
import type { Frontmatter } from "src/misc";
import { isoDate, sortDateDescending } from "src/misc";
import config from "src/config";

const xmlEscape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// RSS 2.0 feed of the published blog posts, at /rss.xml
export async function GET({ site }: { site: URL }) {
  const modules = import.meta.glob<MarkdownInstance<Frontmatter>>("./blog/articles/*.md", { eager: true });
  const posts = sortDateDescending(
    Object.values(modules).filter((post) => post.frontmatter.draft != true)
  );

  const items = Object.entries(modules)
    .filter(([, post]) => post.frontmatter.draft != true)
    .sort(([, a], [, b]) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime())
    .map(([path, post]) => {
      const slug = path.split("/").pop()!.replace(/\.md$/, "");
      const link = new URL(`/blog/articles/${slug}/`, site).href;
      return `    <item>
      <title>${xmlEscape(post.frontmatter.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(`${isoDate(post.frontmatter.date)}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${xmlEscape(post.frontmatter.description ?? post.frontmatter.title)}</description>
    </item>`;
    })
    .join("\n");

  const name = config.metaData.authorName;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${xmlEscape(name)}</title>
    <link>${site.href}</link>
    <description>Berita dan kegiatan ${xmlEscape(name)} (KDL), forum alumni ITB angkatan 85.</description>
    <language>id</language>
    <lastBuildDate>${new Date(`${isoDate(posts[0]?.frontmatter.date ?? new Date())}T00:00:00Z`).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
