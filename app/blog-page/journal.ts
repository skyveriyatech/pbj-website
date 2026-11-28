export interface JournalMediaItem {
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

export interface JournalPost {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: JournalMediaItem[];
  };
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

export function estimateReadingTime(html: string): string {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function formatJournalDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function sanitizeArticleHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<p>\s*(?:&nbsp;|\s)*<\/p>/gi, "");
}

function getApiBase(): string | null {
  return process.env.WORDPRESS_API_URL?.replace(/\/+$/, "") || null;
}

export async function fetchJournalPosts(perPage = 20): Promise<{
  posts: JournalPost[];
  unavailable: boolean;
  hasError: boolean;
}> {
  const apiUrl = getApiBase();
  if (!apiUrl) {
    return { posts: [], unavailable: true, hasError: false };
  }

  try {
    const res = await fetch(`${apiUrl}/posts?_embed&per_page=${perPage}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return { posts: [], unavailable: false, hasError: true };
    }
    const data = await res.json();
    if (!Array.isArray(data)) {
      return { posts: [], unavailable: false, hasError: true };
    }
    return { posts: data, unavailable: false, hasError: false };
  } catch {
    return { posts: [], unavailable: false, hasError: true };
  }
}

export async function fetchJournalMedia(perPage = 20): Promise<JournalMediaItem[]> {
  const apiUrl = getApiBase();
  if (!apiUrl) return [];

  try {
    const res = await fetch(`${apiUrl}/media?per_page=${perPage}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.filter((item) => Boolean(item?.source_url));
  } catch {
    return [];
  }
}

export async function fetchJournalPostBySlug(slug: string): Promise<JournalPost | null> {
  const apiUrl = getApiBase();
  if (!apiUrl) return null;

  try {
    const res = await fetch(
      `${apiUrl}/posts?slug=${encodeURIComponent(slug)}&_embed`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;
    return data[0] as JournalPost;
  } catch {
    return null;
  }
}
