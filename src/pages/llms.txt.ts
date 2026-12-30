import type { MarkdownInstance } from "astro";
import type { Frontmatter } from "src/misc";

// Plain-text summary of the site for AI tools and search assistants, at /llms.txt.
// The article list is built from the blog posts, so it never goes out of date.
export async function GET({ site }: { site: URL }) {
  const modules = import.meta.glob<MarkdownInstance<Frontmatter>>("./blog/articles/*.md", { eager: true });
  const articles = Object.entries(modules)
    .filter(([, post]) => post.frontmatter.draft != true)
    .sort(([, a], [, b]) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime())
    .map(([path, post]) => {
      const slug = path.split("/").pop()!.replace(/\.md$/, "");
      const url = new URL(`/blog/articles/${slug}/`, site).href;
      return `- [${post.frontmatter.title}](${url}): ${post.frontmatter.description ?? ""}`.trimEnd();
    })
    .join("\n");

  const text = `# Koperasi Delapan Lima (KDL)

> Koperasi Delapan Lima (KDL) adalah forum silaturahmi dan pertukaran informasi antara alumni ITB angkatan 85 dan alumni ITB lainnya. KDL berpartisipasi dalam acara yang diselenggarakan anggota, melaksanakan kegiatan sosial, dan mengelola kegiatan usaha untuk menyalurkan kompetensi wirausaha anggota.

## Fakta singkat

- Didirikan pada 20 Mei 2013 dengan 137 anggota awal.
- Anggota adalah alumni ITB angkatan 85. Pada Juli 2022 KDL memiliki 250 anggota dan mengelola aset sekitar Rp 2,3 miliar (sumber: artikel "Sekilas KDL").
- Bahasa situs: Indonesia.
- Pendaftaran anggota: https://form.jotform.me/91323117768459
- Kontak: admin@kdl.or.id

## Halaman utama

- [Beranda](${site.href}): profil singkat KDL dan berita unggulan
- [Blog](${new URL("/blog/", site).href}): semua artikel
- [Tags](${new URL("/tags/", site).href}): artikel menurut topik
- [RSS](${new URL("/rss.xml", site).href}): feed artikel

## Artikel

${articles}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
