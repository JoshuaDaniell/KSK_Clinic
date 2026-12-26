import { env } from '../config/env.js';

export interface BloggerCategoryDto {
  id: number;
  slug: string;
  name: string;
  displayOrder: number;
  postCount: number;
}

export interface BloggerPostDto {
  id: number;
  externalId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string | null;
  imageAlt: string;
  keywords: string[];
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  authorName: string | null;
  readingTimeMinutes: number;
  isFeatured: boolean;
  isSample: boolean;
  externalUrl: string;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string;
}

const BASE_CATEGORIES: Array<{ id: number; slug: string; name: string; displayOrder: number }> = [
  { id: 1, slug: 'orthopaedic-care', name: 'Orthopaedic Care', displayOrder: 1 },
  { id: 2, slug: 'fracture-trauma-care', name: 'Fracture & Trauma Care', displayOrder: 2 },
  { id: 3, slug: 'joint-arthritis-care', name: 'Joint & Arthritis Care', displayOrder: 3 },
  { id: 4, slug: 'sports-ligament-care', name: 'Sports & Ligament Care', displayOrder: 4 },
  { id: 5, slug: 'spine-care', name: 'Spine Care', displayOrder: 5 },
  { id: 6, slug: 'physiotherapy', name: 'Physiotherapy', displayOrder: 6 },
  { id: 7, slug: 'patient-recovery', name: 'Patient Recovery', displayOrder: 7 },
];

interface RawBloggerPost {
  id: string;
  published: string;
  updated?: string;
  url: string;
  title: string;
  content?: string;
  labels?: string[];
  author?: { displayName?: string };
  images?: Array<{ url: string }>;
}

let cachedData: { expiresAt: number; blogId: string | null; posts: BloggerPostDto[] } | null = null;

const CACHE_TTL_MS = 60 * 1000;

interface PublicFeedEntry {
  id?: { $t?: string };
  published?: { $t?: string };
  title?: { $t?: string };
  content?: { $t?: string };
  author?: Array<{ name?: { $t?: string } }>;
  category?: Array<{ term?: string }>;
  link?: Array<{ rel?: string; href?: string }>;
  media$thumbnail?: { url?: string };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)));
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function upgradeBloggerImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return url
    .replace(/\/s\d+(?:-[a-z0-9]+)*\//i, '/s1200/')
    .replace(/=s\d+(?:-[a-z0-9]+)*$/i, '=s1200');
}

function extractHeroImage(raw: RawBloggerPost): string | null {
  if (raw.content) {
    const match = raw.content.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1]) {
      return upgradeBloggerImageUrl(match[1]);
    }
  }
  if (raw.images && raw.images.length > 0 && raw.images[0].url) {
    return upgradeBloggerImageUrl(raw.images[0].url);
  }
  return null;
}

function sanitizeBloggerHtmlServer(html: string, postTitle: string): string {
  let cleaned = html
    // Remove dangerous or non-content elements
    .replace(/<(script|style|iframe|object|embed|noscript|svg|math)[\s\S]*?<\/\1>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/href\s*=\s*["']\s*(?:javascript|vbscript|data):[^"']*["']/gi, 'href="#"')
    .replace(/src\s*=\s*["']\s*(?:javascript|vbscript|data):[^"']*["']/gi, '')
    // Upgrade Blogger inline image URLs to high resolution
    .replace(
      /(<img[^>]+src=["'])([^"']+)(["'][^>]*>)/gi,
      (_m, prefix: string, src: string, suffix: string) =>
        `${prefix}${upgradeBloggerImageUrl(src) ?? src}${suffix}`
    )
    // Strip Blogger inline image sizing/border/style attributes so CSS handles responsiveness
    .replace(
      /<img\b([^>]*?)\s*\/?>/gi,
      (_m, attrs: string) => {
        const cleanAttrs = attrs
          .replace(/\s+(?:width|height|border|style|data-original-width|data-original-height|imageanchor)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
          .replace(/\s*\/\s*$/, '')
          .trim();
        return `<img ${cleanAttrs} loading="lazy" decoding="async" />`;
      }
    )
    // Remove Blogger inline style attributes and spans/fonts so website typography applies consistently
    .replace(/\s+(?:style|class|dir|lang|imageanchor)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/<\/?(?:span|font)\b[^>]*>/gi, '')
    // Unwrap Blogger lightbox anchors wrapping only an <img>
    .replace(
      /<a\b[^>]*href=["'][^"']*(?:googleusercontent\.com|bp\.blogspot\.com|\.(?:png|jpe?g|webp|gif)(?:\?[^"']*)?)["'][^>]*>\s*(<img\b[^>]*\/?>)\s*<\/a>/gi,
      '$1'
    )
    // Unwrap <li><p>...</p></li> so bullets/numbers align cleanly
    .replace(/<li\b[^>]*>\s*<p\b[^>]*>([\s\S]*?)<\/p>\s*<\/li>/gi, '<li>$1</li>')
    // Remove empty spacer paragraphs
    .replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '');

  // Drop duplicate leading <h1> when it matches the post title
  cleaned = cleaned.replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i, (_full, inner: string) => {
    const headingText = stripTags(inner).toLowerCase();
    const normalizedTitle = postTitle.toLowerCase();
    if (
      normalizedTitle &&
      (headingText === normalizedTitle ||
        headingText.includes(normalizedTitle.slice(0, 18)) ||
        normalizedTitle.includes(headingText.slice(0, 18)))
    ) {
      return '';
    }
    return `<h2>${inner}</h2>`;
  });

  // Map any remaining <h1> to <h2>
  cleaned = cleaned.replace(/<h1\b[^>]*>/gi, '<h2>').replace(/<\/h1>/gi, '</h2>');

  // Remove empty wrapper divs/strong tags around images and wrap standalone images cleanly
  cleaned = cleaned
    .replace(/<div\b[^>]*>(?:\s|&nbsp;)*(<img\b[^>]*\/?>)(?:\s|&nbsp;)*<\/div>/gi, '$1')
    .replace(/<strong\b[^>]*>(?:\s|&nbsp;)*(<img\b[^>]*\/?>)(?:\s|&nbsp;)*<\/strong>/gi, '$1')
    .replace(/<div\b[^>]*>(?:\s|&nbsp;)*(<img\b[^>]*\/?>)(?:\s|&nbsp;)*<\/div>/gi, '$1')
    .replace(/<img\b[^>]*\/?>/gi, (imgTag) => {
      const isPortrait = /ksk(?:%20|\s|_|-)*doc/i.test(imgTag);
      const cls = isPortrait
        ? 'article-inline-figure article-inline-figure--portrait'
        : 'article-inline-figure';
      return `<figure class="${cls}">${imgTag}</figure>`;
    });

  return cleaned.trim();
}

function convertBloggerHtmlToStructuredText(html: string, postTitle: string): {
  content: string;
  excerpt: string;
} {
  const content = sanitizeBloggerHtmlServer(html, postTitle);

  const paraMatches = [...content.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)];
  const firstParagraph = paraMatches
    .map((m) => stripTags(m[1]))
    .find((t) => t.length > 55);
  const rawExcerpt = firstParagraph || stripTags(content);
  const excerpt =
    rawExcerpt.length > 195
      ? `${rawExcerpt.slice(0, 192).replace(/\s+\S*$/, '')}...`
      : rawExcerpt;

  return { content, excerpt };
}

function classifyPost(title: string, labels: string[] | undefined) {
  const joined = `${title} ${(labels ?? []).join(' ')}`.toLowerCase();
  if (/spine|cervical|lumbar|sciatica/.test(joined)) return BASE_CATEGORIES[4];
  if (/physiotherap|rehab|exercise/.test(joined)) return BASE_CATEGORIES[5];
  if (/ligament|tendon|sport|acl|meniscus/.test(joined)) return BASE_CATEGORIES[3];
  if (/rheumatoid|arthritis|joint pain|stiffness/.test(joined)) return BASE_CATEGORIES[2];
  if (/fracture|salvage|trauma|thumb|cast/.test(joined)) return BASE_CATEGORIES[1];
  if (/recovery journey|patient|young patient/.test(joined)) return BASE_CATEGORIES[6];
  return BASE_CATEGORIES[0];
}

function extractSlugFromUrl(url: string, fallbackTitle: string): string {
  const match = url.match(/\/([^/]+)\.html$/i);
  if (match?.[1]) return match[1].toLowerCase();
  return fallbackTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

async function resolveBlogId(): Promise<string | null> {
  if (env.BLOGGER_BLOG_ID) return env.BLOGGER_BLOG_ID;
  if (!env.BLOGGER_API_KEY || !env.BLOGGER_BLOG_URL) return null;
  if (cachedData?.blogId) return cachedData.blogId;

  const lookupUrl = new URL('https://www.googleapis.com/blogger/v3/blogs/byurl');
  lookupUrl.searchParams.set('url', env.BLOGGER_BLOG_URL);
  lookupUrl.searchParams.set('key', env.BLOGGER_API_KEY);

  const res = await fetch(lookupUrl.toString(), { signal: AbortSignal.timeout(7000) });
  if (!res.ok) return null;
  const info = (await res.json()) as { id?: string };
  return info.id ?? null;
}

export function isBloggerConfigured(): boolean {
  return Boolean(env.BLOGGER_API_KEY && (env.BLOGGER_BLOG_ID || env.BLOGGER_BLOG_URL));
}

async function fetchPublicBloggerJsonFeed(): Promise<BloggerPostDto[]> {
  const baseUrl = env.BLOGGER_BLOG_URL.replace(/\/$/, '');
  const feedUrl = `${baseUrl}/feeds/posts/default?alt=json&max-results=50`;
  const res = await fetch(feedUrl, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    throw new Error(`Blogger public feed returned HTTP ${res.status}`);
  }

  const payload = (await res.json()) as { feed?: { entry?: PublicFeedEntry[] } };
  const entries = payload.feed?.entry ?? [];

  return entries.map((entry, idx) => {
    const cleanTitle = decodeHtmlEntities(entry.title?.$t ?? 'KSK OrthoCare Health Insight').trim();
    const altLink = entry.link?.find((l) => l.rel === 'alternate')?.href ?? env.BLOGGER_BLOG_URL;
    const { content, excerpt } = convertBloggerHtmlToStructuredText(
      entry.content?.$t ?? '',
      cleanTitle
    );
    const words = stripTags(content).split(/\s+/).filter(Boolean).length;
    const labels = (entry.category ?? []).map((c) => c.term ?? '').filter(Boolean);
    const category = classifyPost(cleanTitle, labels);
    const slug = extractSlugFromUrl(altLink, cleanTitle);
    const imgMatch = (entry.content?.$t ?? '').match(/<img[^>]+src=["']([^"']+)["']/i);
    const featuredImage =
      upgradeBloggerImageUrl(imgMatch?.[1]) ||
      upgradeBloggerImageUrl(entry.media$thumbnail?.url);

    return {
      id: idx + 1,
      externalId: entry.id?.$t ?? `${idx + 1}`,
      title: cleanTitle,
      slug,
      excerpt,
      content,
      featuredImage,
      imageAlt: cleanTitle,
      keywords: [category.name, ...labels, 'K.S.K Orthocare'],
      categoryId: category.id,
      categoryName: category.name,
      categorySlug: category.slug,
      authorName: entry.author?.[0]?.name?.$t || 'KSK OrthoCare Clinic',
      readingTimeMinutes: Math.max(2, Math.ceil(words / 200)),
      isFeatured: idx === 0,
      isSample: false,
      externalUrl: altLink,
      seoTitle: `${cleanTitle} | K.S.K Orthocare Clinic`,
      seoDescription: excerpt,
      publishedAt: entry.published?.$t ?? new Date().toISOString(),
    };
  });
}

export async function fetchBloggerPosts(): Promise<BloggerPostDto[]> {
  if (cachedData && Date.now() < cachedData.expiresAt) {
    return cachedData.posts;
  }

  let mapped: BloggerPostDto[] = [];
  let blogId: string | null = cachedData?.blogId ?? null;

  if (env.BLOGGER_API_KEY) {
    try {
      blogId = await resolveBlogId();
      if (blogId) {
        const postsUrl = new URL(`https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts`);
        postsUrl.searchParams.set('key', env.BLOGGER_API_KEY);
        postsUrl.searchParams.set('fetchImages', 'true');
        postsUrl.searchParams.set('fetchBodies', 'true');
        postsUrl.searchParams.set('maxResults', '50');

        const res = await fetch(postsUrl.toString(), { signal: AbortSignal.timeout(8000) });
        if (res.ok) {
          const payload = (await res.json()) as { items?: RawBloggerPost[] };
          const items = payload.items ?? [];
          mapped = items.map((raw, idx) => {
            const cleanTitle = decodeHtmlEntities(raw.title).trim();
            const { content, excerpt } = convertBloggerHtmlToStructuredText(
              raw.content ?? '',
              cleanTitle
            );
            const words = stripTags(content).split(/\s+/).filter(Boolean).length;
            const category = classifyPost(cleanTitle, raw.labels);
            const slug = extractSlugFromUrl(raw.url, cleanTitle);

            return {
              id: idx + 1,
              externalId: raw.id,
              title: cleanTitle,
              slug,
              excerpt,
              content,
              featuredImage: extractHeroImage(raw),
              imageAlt: cleanTitle,
              keywords: [category.name, ...(raw.labels ?? []), 'K.S.K Orthocare'],
              categoryId: category.id,
              categoryName: category.name,
              categorySlug: category.slug,
              authorName: raw.author?.displayName || 'KSK OrthoCare Clinic',
              readingTimeMinutes: Math.max(2, Math.ceil(words / 200)),
              isFeatured: idx === 0,
              isSample: false,
              externalUrl: raw.url,
              seoTitle: `${cleanTitle} | K.S.K Orthocare Clinic`,
              seoDescription: excerpt,
              publishedAt: raw.published,
            };
          });
        }
      }
    } catch {
      // Fall through to public Blogger JSON feed
    }
  }

  if (mapped.length === 0) {
    mapped = await fetchPublicBloggerJsonFeed();
  }

  cachedData = {
    expiresAt: Date.now() + CACHE_TTL_MS,
    blogId,
    posts: mapped,
  };

  return mapped;
}

export function buildBloggerCategories(posts: BloggerPostDto[]): BloggerCategoryDto[] {
  return BASE_CATEGORIES.map((cat) => ({
    ...cat,
    postCount: posts.filter((p) => p.categorySlug === cat.slug).length,
  })).filter((cat) => cat.postCount > 0);
}
