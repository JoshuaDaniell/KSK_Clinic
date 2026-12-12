import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import {
  type AuthenticatedRequest,
  requireAdminAuth,
  requireRole,
} from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  buildBloggerCategories,
  fetchBloggerPosts,
  isBloggerConfigured,
} from '../services/blogger.service.js';
import { imageUploadMiddleware, saveValidatedImage } from '../utils/upload.js';

export const blogsRouter = Router();

function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 200));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

// Public: list categories
blogsRouter.get('/categories', async (_req, res, next) => {
  try {
    if (isBloggerConfigured()) {
      try {
        const posts = await fetchBloggerPosts();
        if (posts.length > 0) {
          res.json({ categories: buildBloggerCategories(posts) });
          return;
        }
      } catch {
        // Fallback cleanly to PostgreSQL categories if external Blogger API is unreachable
      }
    }

    const result = await query<{
      id: number;
      slug: string;
      name: string;
      display_order: number;
      post_count: string;
    }>(
      `SELECT c.id, c.slug, c.name, c.display_order,
              COUNT(p.id) FILTER (WHERE p.status = 'published') AS post_count
       FROM blog_categories c
       LEFT JOIN blog_posts p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.display_order ASC`
    );

    res.json({
      categories: result.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        displayOrder: r.display_order,
        postCount: Number(r.post_count),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Public: list published articles with search & category filter
blogsRouter.get('/', async (req, res, next) => {
  try {
    const schema = z.object({
      category: z.string().trim().optional(),
      search: z.string().trim().max(120).optional(),
    });
    const parsed = schema.parse(req.query);

    if (isBloggerConfigured()) {
      try {
        const allPosts = await fetchBloggerPosts();
        if (allPosts.length > 0) {
          const filtered = allPosts.filter((post) => {
            if (parsed.category && post.categorySlug !== parsed.category) {
              return false;
            }
            if (parsed.search) {
              const q = parsed.search.toLowerCase();
              const hay = `${post.title} ${post.excerpt} ${post.content} ${post.categoryName}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          });
          res.json({ posts: filtered });
          return;
        }
      } catch {
        // Fallback cleanly to PostgreSQL if external Blogger API is unreachable
      }
    }

    const conditions: string[] = ["p.status = 'published'"];
    const params: unknown[] = [];

    if (parsed.category) {
      params.push(parsed.category);
      conditions.push(`c.slug = $${params.length}`);
    }
    if (parsed.search) {
      params.push(`%${parsed.search}%`);
      conditions.push(
        `(p.title ILIKE $${params.length} OR p.excerpt ILIKE $${params.length} OR p.content ILIKE $${params.length} OR c.name ILIKE $${params.length})`
      );
    }

    const result = await query<{
      id: number;
      title: string;
      slug: string;
      excerpt: string;
      featured_image: string | null;
      category_id: number;
      category_name: string;
      category_slug: string;
      author_display_name: string | null;
      reading_time_minutes: number;
      is_featured: boolean;
      is_sample: boolean;
      seo_title: string | null;
      seo_description: string | null;
      published_at: string | null;
      created_at: string;
    }>(
      `SELECT
         p.id, p.title, p.slug, p.excerpt, p.featured_image,
         c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
         p.author_display_name, p.reading_time_minutes, p.is_featured, p.is_sample,
         p.seo_title, p.seo_description, p.published_at, p.created_at
       FROM blog_posts p
       INNER JOIN blog_categories c ON c.id = p.category_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY p.is_featured DESC, p.published_at DESC NULLS LAST, p.created_at DESC`,
      params
    );

    res.json({
      posts: result.rows.map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        excerpt: r.excerpt,
        featuredImage: r.featured_image,
        categoryId: r.category_id,
        categoryName: r.category_name,
        categorySlug: r.category_slug,
        authorName: r.author_display_name,
        readingTimeMinutes: r.reading_time_minutes,
        isFeatured: r.is_featured,
        isSample: r.is_sample,
        seoTitle: r.seo_title,
        seoDescription: r.seo_description,
        publishedAt: r.published_at ?? r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Admin: list ALL posts (including drafts)
blogsRouter.get(
  '/admin/all',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const result = await query<{
        id: number;
        title: string;
        slug: string;
        excerpt: string;
        content: string;
        featured_image: string | null;
        category_id: number;
        category_name: string;
        category_slug: string;
        author_display_name: string | null;
        reading_time_minutes: number;
        is_featured: boolean;
        is_sample: boolean;
        status: 'draft' | 'published';
        seo_title: string | null;
        seo_description: string | null;
        published_at: string | null;
        created_at: string;
        updated_at: string;
      }>(
        `SELECT
           p.id, p.title, p.slug, p.excerpt, p.content, p.featured_image,
           c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
           p.author_display_name, p.reading_time_minutes, p.is_featured, p.is_sample,
           p.status, p.seo_title, p.seo_description, p.published_at, p.created_at, p.updated_at
         FROM blog_posts p
         INNER JOIN blog_categories c ON c.id = p.category_id
         ORDER BY p.updated_at DESC`
      );

      res.json({
        posts: result.rows.map((r) => ({
          id: r.id,
          title: r.title,
          slug: r.slug,
          excerpt: r.excerpt,
          content: r.content,
          featuredImage: r.featured_image,
          categoryId: r.category_id,
          categoryName: r.category_name,
          categorySlug: r.category_slug,
          authorName: r.author_display_name,
          readingTimeMinutes: r.reading_time_minutes,
          isFeatured: r.is_featured,
          isSample: r.is_sample,
          status: r.status,
          seoTitle: r.seo_title,
          seoDescription: r.seo_description,
          publishedAt: r.published_at,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// Public: get single published post by slug + related articles
blogsRouter.get('/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug;

    if (isBloggerConfigured()) {
      try {
        const allPosts = await fetchBloggerPosts();
        if (allPosts.length > 0) {
          const found = allPosts.find((p) => p.slug === slug);
          if (!found) {
            throw new HttpError(404, 'Health article not found.');
          }
          const related = allPosts
            .filter((p) => p.slug !== slug)
            .sort((a, b) =>
              Number(b.categorySlug === found.categorySlug) -
              Number(a.categorySlug === found.categorySlug)
            )
            .slice(0, 3);
          res.json({ post: found, related });
          return;
        }
      } catch (err) {
        if (err instanceof HttpError) throw err;
        // Fallback cleanly to PostgreSQL if external Blogger API is unreachable
      }
    }

    const postRes = await query<{
      id: number;
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      featured_image: string | null;
      category_id: number;
      category_name: string;
      category_slug: string;
      author_display_name: string | null;
      reading_time_minutes: number;
      is_featured: boolean;
      is_sample: boolean;
      seo_title: string | null;
      seo_description: string | null;
      published_at: string | null;
      created_at: string;
    }>(
      `SELECT
         p.id, p.title, p.slug, p.excerpt, p.content, p.featured_image,
         c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
         p.author_display_name, p.reading_time_minutes, p.is_featured, p.is_sample,
         p.seo_title, p.seo_description, p.published_at, p.created_at
       FROM blog_posts p
       INNER JOIN blog_categories c ON c.id = p.category_id
       WHERE p.slug = $1 AND p.status = 'published'`,
      [slug]
    );

    if (postRes.rowCount === 0) {
      throw new HttpError(404, 'Health article not found.');
    }

    const r = postRes.rows[0];
    const relatedRes = await query<{
      id: number;
      title: string;
      slug: string;
      excerpt: string;
      featured_image: string | null;
      category_name: string;
      category_slug: string;
      reading_time_minutes: number;
      published_at: string | null;
      created_at: string;
    }>(
      `SELECT
         p.id, p.title, p.slug, p.excerpt, p.featured_image,
         c.name AS category_name, c.slug AS category_slug,
         p.reading_time_minutes, p.published_at, p.created_at
       FROM blog_posts p
       INNER JOIN blog_categories c ON c.id = p.category_id
       WHERE p.status = 'published' AND p.id <> $1
       ORDER BY (p.category_id = $2) DESC, p.published_at DESC NULLS LAST
       LIMIT 3`,
      [r.id, r.category_id]
    );

    res.json({
      post: {
        id: r.id,
        title: r.title,
        slug: r.slug,
        excerpt: r.excerpt,
        content: r.content,
        featuredImage: r.featured_image,
        categoryId: r.category_id,
        categoryName: r.category_name,
        categorySlug: r.category_slug,
        authorName: r.author_display_name,
        readingTimeMinutes: r.reading_time_minutes,
        isFeatured: r.is_featured,
        isSample: r.is_sample,
        seoTitle: r.seo_title,
        seoDescription: r.seo_description,
        publishedAt: r.published_at ?? r.created_at,
      },
      related: relatedRes.rows.map((rel) => ({
        id: rel.id,
        title: rel.title,
        slug: rel.slug,
        excerpt: rel.excerpt,
        featuredImage: rel.featured_image,
        categoryName: rel.category_name,
        categorySlug: rel.category_slug,
        readingTimeMinutes: rel.reading_time_minutes,
        publishedAt: rel.published_at ?? rel.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Admin: upload blog featured image
blogsRouter.post(
  '/admin/upload-image',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  imageUploadMiddleware.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new HttpError(400, 'Please attach an image file.');
      }
      const saved = await saveValidatedImage(req.file, 'blog');
      res.status(201).json({ imageUrl: saved.apiUrl });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: create category
blogsRouter.post(
  '/admin/categories',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const schema = z.object({
        name: z.string().trim().min(2).max(100),
      });
      const { name } = schema.parse(req.body);
      const slug = slugify(name);

      const maxOrderRes = await query<{ max_order: number | null }>(
        'SELECT MAX(display_order) AS max_order FROM blog_categories'
      );
      const nextOrder = (maxOrderRes.rows[0]?.max_order ?? 10) + 1;

      const insertRes = await query<{ id: number; slug: string; name: string }>(
        `INSERT INTO blog_categories (slug, name, display_order)
         VALUES ($1, $2, $3)
         RETURNING id, slug, name`,
        [slug, name, nextOrder]
      );
      res.status(201).json({ category: insertRes.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

const blogPayloadSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: z.string().trim().min(3).max(200).optional(),
  excerpt: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20),
  featuredImage: z.string().trim().max(500).nullable().optional(),
  categoryId: z.coerce.number().int().positive(),
  authorName: z.string().trim().max(140).nullable().optional(),
  isFeatured: z.boolean().default(false),
  isSample: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  seoTitle: z.string().trim().max(200).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
});

// Admin: create blog post
blogsRouter.post(
  '/admin/posts',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const input = blogPayloadSchema.parse(req.body);
      const finalSlug = slugify(input.slug || input.title);
      const readingMinutes = estimateReadingMinutes(input.content);
      const publishedAt = input.status === 'published' ? new Date().toISOString() : null;

      const result = await query<{ id: number; slug: string; status: string }>(
        `INSERT INTO blog_posts (
           title, slug, excerpt, content, featured_image, category_id,
           author_id, author_display_name, reading_time_minutes,
           is_featured, is_sample, status, seo_title, seo_description, published_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         RETURNING id, slug, status`,
        [
          input.title,
          finalSlug,
          input.excerpt,
          input.content,
          input.featuredImage || null,
          input.categoryId,
          req.admin!.id,
          input.authorName || null,
          readingMinutes,
          input.isFeatured,
          input.isSample,
          input.status,
          input.seoTitle || null,
          input.seoDescription || null,
          publishedAt,
        ]
      );

      res.status(201).json({ post: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: edit/publish/unpublish blog post
blogsRouter.patch(
  '/admin/posts/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const input = blogPayloadSchema.partial().parse(req.body);

      const existing = await query<{
        id: number;
        status: 'draft' | 'published';
        published_at: string | null;
      }>('SELECT id, status, published_at FROM blog_posts WHERE id = $1', [id]);

      if (existing.rowCount === 0) {
        throw new HttpError(404, 'Blog article not found.');
      }

      const nextStatus = input.status ?? existing.rows[0].status;
      const nextPublishedAt =
        nextStatus === 'published'
          ? existing.rows[0].published_at ?? new Date().toISOString()
          : existing.rows[0].published_at;

      const readingMinutes = input.content
        ? estimateReadingMinutes(input.content)
        : null;

      const updateRes = await query<{ id: number; slug: string; status: string }>(
        `UPDATE blog_posts
         SET title = COALESCE($1, title),
             slug = COALESCE($2, slug),
             excerpt = COALESCE($3, excerpt),
             content = COALESCE($4, content),
             featured_image = COALESCE($5, featured_image),
             category_id = COALESCE($6, category_id),
             author_display_name = COALESCE($7, author_display_name),
             reading_time_minutes = COALESCE($8, reading_time_minutes),
             is_featured = COALESCE($9, is_featured),
             is_sample = COALESCE($10, is_sample),
             status = $11,
             seo_title = COALESCE($12, seo_title),
             seo_description = COALESCE($13, seo_description),
             published_at = $14,
             updated_at = NOW()
         WHERE id = $15
         RETURNING id, slug, status`,
        [
          input.title ?? null,
          input.slug ? slugify(input.slug) : null,
          input.excerpt ?? null,
          input.content ?? null,
          input.featuredImage === undefined ? null : input.featuredImage,
          input.categoryId ?? null,
          input.authorName === undefined ? null : input.authorName,
          readingMinutes,
          input.isFeatured ?? null,
          input.isSample ?? null,
          nextStatus,
          input.seoTitle === undefined ? null : input.seoTitle,
          input.seoDescription === undefined ? null : input.seoDescription,
          nextPublishedAt,
          id,
        ]
      );

      res.json({ post: updateRes.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: delete blog post
blogsRouter.delete(
  '/admin/posts/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const del = await query('DELETE FROM blog_posts WHERE id = $1 RETURNING id', [id]);
      if (del.rowCount === 0) {
        throw new HttpError(404, 'Blog article not found.');
      }
      res.json({ message: 'Article deleted.' });
    } catch (err) {
      next(err);
    }
  }
);
