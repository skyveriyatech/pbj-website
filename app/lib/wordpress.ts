export interface WpMediaItem {
  id: number;
  date: string;
  source_url: string;
  alt_text?: string;
  title?: { rendered: string };
  media_details?: {
    width?: number;
    height?: number;
  };
}

export interface WpPost {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: WpMediaItem[];
  };
}

export interface WpPageData {
  id: number;
  slug: string;
  title: string;
  contentHtml: string;
  paragraphs: string[];
  excerpt: string;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
}

const NAMED_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#039;": "'",
  "&nbsp;": " ",
  "&hellip;": "…",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
  "&ndash;": "–",
  "&mdash;": "—",
  "&middot;": "·",
  "&bull;": "•",
};

export function decodeHtmlEntities(text: string): string {
  if (!text) return "";
  return text
    .replace(
      /&(?:amp|lt|gt|quot|apos|#039|nbsp|hellip|rsquo|lsquo|rdquo|ldquo|ndash|mdash|middot|bull);/gi,
      (match) => NAMED_ENTITIES[match.toLowerCase()] ?? match
    )
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

export function stripHtml(html: string): string {
  if (!html) return "";
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s*\[\s*(?:…|\.\.\.)\s*\]\s*$/g, "…")
    .trim();
}

export function extractParagraphs(html: string): string[] {
  if (!html) return [];
  const matches = html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi);
  if (matches && matches.length > 0) {
    return matches.map((p) => stripHtml(p)).filter(Boolean);
  }
  const plain = stripHtml(html);
  return plain ? [plain] : [];
}

export function getWpApiBase(): string | null {
  return process.env.WORDPRESS_API_URL?.replace(/\/+$/, "") || null;
}

export async function fetchWpPage(slug: string): Promise<WpPageData | null> {
  const apiUrl = getWpApiBase();
  if (!apiUrl) return null;

  try {
    const res = await fetch(
      `${apiUrl}/pages?slug=${encodeURIComponent(slug)}&_embed`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const page = data[0] as WpPost;
    const media = page._embedded?.["wp:featuredmedia"]?.[0];
    return {
      id: page.id,
      slug: page.slug,
      title: decodeHtmlEntities(page.title?.rendered || ""),
      contentHtml: page.content?.rendered || "",
      paragraphs: extractParagraphs(page.content?.rendered || ""),
      excerpt: stripHtml(page.excerpt?.rendered || ""),
      featuredImageUrl: media?.source_url,
      featuredImageAlt: media?.alt_text || decodeHtmlEntities(page.title?.rendered || ""),
    };
  } catch {
    return null;
  }
}

export async function fetchWpPostsByCategory(
  categorySlug: string,
  perPage = 20
): Promise<WpPost[]> {
  const apiUrl = getWpApiBase();
  if (!apiUrl) return [];

  try {
    const catRes = await fetch(
      `${apiUrl}/categories?slug=${encodeURIComponent(categorySlug)}`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (!catRes.ok) return [];
    const cats = await catRes.json();
    if (!Array.isArray(cats) || cats.length === 0) return [];

    const catId = cats[0].id;
    const postsRes = await fetch(
      `${apiUrl}/posts?categories=${catId}&_embed&per_page=${perPage}`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (!postsRes.ok) return [];
    const posts = await postsRes.json();
    return Array.isArray(posts) ? (posts as WpPost[]) : [];
  } catch {
    return [];
  }
}

export interface ParsedContactDetails {
  subtitle?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export function parseContactFromWpPage(page: WpPageData | null): ParsedContactDetails {
  if (!page) return {};
  const text = page.paragraphs.join("\n");
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = text.match(/(?:phone|tel|mobile|call)[^0-9+]*([+\d][\d\s-]{7,15})/i);
  const addressMatch = text.match(/(?:studio\s*address|address|studio)\s*:\s*([^\n]+)/i);

  const firstLine = page.paragraphs.find(
    (p) => !p.includes("@") && !/^(?:phone|tel|address|studio)/i.test(p)
  );

  return {
    subtitle: firstLine || undefined,
    email: emailMatch ? emailMatch[0].trim() : undefined,
    phone: phoneMatch ? phoneMatch[1].trim() : undefined,
    address: addressMatch ? addressMatch[1].trim() : undefined,
  };
}
