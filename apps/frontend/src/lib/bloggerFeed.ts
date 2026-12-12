import {
  BLOGGER_BLOG_URL,
  BLOG_CATEGORIES,
  BLOG_POSTS,
  type BlogCategory,
  type BlogPostDetail,
} from '../data/blogs';
import { api } from './api';

interface JsonpEntry {
  id?: { $t?: string };
  published?: { $t?: string };
  title?: { $t?: string };
  content?: { $t?: string };
  author?: Array<{ name?: { $t?: string } }>;
  category?: Array<{ term?: string }>;
  link?: Array<{ rel?: string; href?: string }>;
  media$thumbnail?: { url?: string };
}

interface JsonpFeedResponse {
  feed?: {
    entry?: JsonpEntry[];
  };
}

let sessionCache: {
  expiresAt: number;
  categories: BlogCategory[];
  posts: BlogPostDetail[];
} | null = null;

function decodeHtml(input: string): string {
  if (typeof document === 'undefined') return input;
  const txt = document.createElement('textarea');
  txt.innerHTML = input;
  return txt.value.replace(/\u00A0/g, ' ');
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function upgradeBloggerImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return url.replace(/\/s\d+(-c)?\//i, '/s1200/').replace(/=s\d+(-c)?$/i, '=s1200');
}

function convertBloggerHtml(html: string, title: string): {
  content: string;
  excerpt: string;
  firstImage: string | null;
} {
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  const firstImage = imgMatch?.[1] ? upgradeBloggerImageUrl(imgMatch[1]) : null;

  const cleaned = html
    .replace(/<div[^>]*class=["'][^"']*separator[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '\n')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const blocks: string[] = [];
  const blockRegex = /<(h1|h2|h3|h4|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  let skippedH1 = false;

  while ((match = blockRegex.exec(cleaned)) !== null) {
    const tag = match[1].toLowerCase();
    const text = stripTags(match[2]);
    if (!text) continue;

    if (tag === 'h1' && !skippedH1) {
      skippedH1 = true;
      if (text.toLowerCase().includes(title.slice(0, 16).toLowerCase())) {
        continue;
      }
      blocks.push(`## ${text}`);
      continue;
    }

    if (tag === 'h2' || tag === 'h1') {
      blocks.push(`## ${text}`);
    } else if (tag === 'h3' || tag === 'h4') {
      blocks.push(`### ${text}`);
    } else if (tag === 'li') {
      blocks.push(`- ${text}`);
    } else {
      blocks.push(text);
    }
  }

  const content = blocks.join('\n\n') || stripTags(cleaned);
  const firstPara = blocks.find(
    (b) => !b.startsWith('#') && !b.startsWith('-') && b.length > 55
  );
  const rawExcerpt = firstPara || stripTags(cleaned);
  const excerpt =
    rawExcerpt.length > 195
      ? `${rawExcerpt.slice(0, 192).replace(/\s+\S*$/, '')}...`
      : rawExcerpt;

  return { content, excerpt, firstImage };
}

function classifyPost(title: string, labels: string[]): BlogCategory {
  const hay = `${title} ${labels.join(' ')}`.toLowerCase();
  if (/spine|cervical|lumbar|sciatica/.test(hay)) return BLOG_CATEGORIES[4];
  if (/physiotherap|recovery support|exercise/.test(hay)) return BLOG_CATEGORIES[5];
  if (/ligament|tendon|sport|acl|meniscus/.test(hay)) return BLOG_CATEGORIES[3];
  if (/rheumatoid|arthritis|joint pain|stiffness/.test(hay)) return BLOG_CATEGORIES[2];
  if (/fracture|salvage|trauma|thumb|cast/.test(hay)) return BLOG_CATEGORIES[1];
  if (/recovery journey|young patient|patient/.test(hay)) return BLOG_CATEGORIES[6];
  return BLOG_CATEGORIES[0];
}

function fetchPublicBloggerJsonp(): Promise<BlogPostDetail[]> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      reject(new Error('No browser DOM for JSONP'));
      return;
    }

    const callbackName = `__kskBloggerCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const win = window as unknown as Record<string, unknown>;

    const cleanup = () => {
      delete win[callbackName];
      script.remove();
    };

    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Blogger feed request timed out'));
    }, 6500);

    win[callbackName] = (payload: JsonpFeedResponse) => {
      window.clearTimeout(timer);
      cleanup();

      const entries = payload?.feed?.entry ?? [];
      if (entries.length === 0) {
        reject(new Error('No entries in Blogger feed'));
        return;
      }

      const mapped: BlogPostDetail[] = entries.map((entry, idx) => {
        const title = decodeHtml(entry.title?.$t ?? 'KSK OrthoCare Health Insight').trim();
        const altLink = entry.link?.find((l) => l.rel === 'alternate')?.href ?? BLOGGER_BLOG_URL;
        const slugMatch = altLink.match(/\/([^/]+)\.html$/i);
        const slug =
          slugMatch?.[1]?.toLowerCase() ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 140);

        const labels = (entry.category ?? [])
          .map((c) => c.term ?? '')
          .filter(Boolean);
        const cat = classifyPost(title, labels);
        const html = entry.content?.$t ?? '';
        const { content, excerpt, firstImage } = convertBloggerHtml(html, title);
        const thumb =
          upgradeBloggerImageUrl(entry.media$thumbnail?.url) || firstImage;
        const words = content.trim().split(/\s+/).filter(Boolean).length;

        return {
          id: idx + 1,
          slug,
          title,
          excerpt,
          featuredImage: thumb,
          imageAlt: title,
          keywords: [cat.name, ...labels, 'KSK OrthoCare'],
          categoryId: cat.id,
          categoryName: cat.name,
          categorySlug: cat.slug,
          authorName: entry.author?.[0]?.name?.$t || 'KSK OrthoCare',
          readingTimeMinutes: Math.max(2, Math.ceil(words / 200)),
          isFeatured: idx === 0,
          isSample: false,
          externalUrl: altLink,
          seoTitle: `${title} | K.S.K Orthocare Clinic`,
          seoDescription: excerpt,
          publishedAt: entry.published?.$t ?? new Date().toISOString(),
          content,
        };
      });

      resolve(mapped);
    };

    script.src = `${BLOGGER_BLOG_URL.replace(/\/$/, '')}/feeds/posts/default?alt=json-in-script&max-results=50&callback=${encodeURIComponent(
      callbackName
    )}`;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      reject(new Error('Failed to load Blogger JSONP script'));
    };
    document.head.appendChild(script);
  });
}

function buildCategoriesFromPosts(posts: BlogPostDetail[]): BlogCategory[] {
  return BLOG_CATEGORIES.map((cat) => ({
    ...cat,
    postCount: posts.filter((p) => p.categorySlug === cat.slug).length,
  })).filter((c) => (c.postCount ?? 0) > 0);
}

export async function loadHealthInsights(): Promise<{
  categories: BlogCategory[];
  posts: BlogPostDetail[];
}> {
  if (sessionCache && Date.now() < sessionCache.expiresAt) {
    return {
      categories: sessionCache.categories,
      posts: sessionCache.posts,
    };
  }

  // 1. Try authenticated backend Blogger v3 API proxy first
  try {
    const [catRes, postRes] = await Promise.all([
      api.getBlogCategories(),
      api.getBlogPosts(),
    ]);
    if (postRes.posts.length > 0) {
      const detailedPosts = postRes.posts as BlogPostDetail[];
      const categories =
        catRes.categories.length > 0
          ? catRes.categories
          : buildCategoriesFromPosts(detailedPosts);
      sessionCache = {
        expiresAt: Date.now() + 5 * 60 * 1000,
        categories,
        posts: detailedPosts,
      };
      return { categories, posts: detailedPosts };
    }
  } catch {
    // Backend unavailable on static deployments; fall through to public Blogger feed
  }

  // 2. Try live public Blogger JSONP feed directly (zero API key needed)
  try {
    const jsonpPosts = await fetchPublicBloggerJsonp();
    if (jsonpPosts.length > 0) {
      const categories = buildCategoriesFromPosts(jsonpPosts);
      sessionCache = {
        expiresAt: Date.now() + 5 * 60 * 1000,
        categories,
        posts: jsonpPosts,
      };
      return { categories, posts: jsonpPosts };
    }
  } catch {
    // Offline fallback below
  }

  // 3. Fallback to bundled KSK OrthoCare Blogger snapshot
  return {
    categories: buildCategoriesFromPosts(BLOG_POSTS),
    posts: BLOG_POSTS,
  };
}

export async function loadHealthInsightBySlug(slug: string): Promise<{
  post: BlogPostDetail | null;
  related: BlogPostDetail[];
}> {
  try {
    const res = await api.getBlogPostBySlug(slug);
    if (res.post) {
      return {
        post: res.post,
        related: (res.related as BlogPostDetail[]) ?? [],
      };
    }
  } catch {
    // Fallback to live Blogger JSONP / bundled Blogger posts
  }

  const { posts } = await loadHealthInsights();
  const found = posts.find((p) => p.slug === slug) ?? null;
  const related = found
    ? posts
        .filter((p) => p.slug !== slug)
        .sort(
          (a, b) =>
            Number(b.categorySlug === found.categorySlug) -
            Number(a.categorySlug === found.categorySlug)
        )
        .slice(0, 3)
    : [];
  return { post: found, related };
}
