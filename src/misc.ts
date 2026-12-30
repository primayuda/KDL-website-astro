import { MarkdownInstance } from "astro";

export interface Frontmatter {
  layout: string;
  title: string;
  date: string;
  image?: string;
  /** Smaller version of `image` for the article cards (shown ~300px wide). Falls back to `image`. */
  thumbnail?: string;
  /** 1200x630 image for link previews (WhatsApp, Facebook, ...). Falls back to the site default. */
  ogImage?: string;
  imageDescription?: string;
  tags: Array<string>;
  description: string;
  draft?: boolean;
}

/** "20 February 2021" -> "2021-02-20". Same result on any machine or time zone (unlike toISOString). */
export function isoDate(input: string | Date): string {
  const d = new Date(input);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function sortDateDescending(arg: MarkdownInstance<Frontmatter>[]) {
  return arg.sort((a, b) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime());
}

export function getAllUniqueTags(arg: MarkdownInstance<Frontmatter>[]) {
  return Array.from(new Set(arg.map((e) => e.frontmatter.tags).flat()).values());
}

export function capitalizeString(arg: string) {
  return arg[0].toUpperCase() + arg.slice(1);
}
