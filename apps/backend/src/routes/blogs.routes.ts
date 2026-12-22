import { Router } from 'express';
import { buildBloggerCategories, fetchBloggerPosts } from '../services/blogger.service.js';

export const blogsRouter = Router();

blogsRouter.get('/categories', async (_req, res, next) => {
  try {
    const posts = await fetchBloggerPosts();
    const categories = buildBloggerCategories(posts);
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

blogsRouter.get('/', async (req, res, next) => {
  try {
    const posts = await fetchBloggerPosts();
    const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const filtered = posts.filter((post) => {
      if (category && post.categorySlug.toLowerCase() !== category) {
        return false;
      }
      if (search) {
        const hay = `${post.title} ${post.excerpt} ${post.categoryName} ${post.keywords.join(' ')} ${post.content}`.toLowerCase();
        return hay.includes(search);
      }
      return true;
    });

    res.json({ posts: filtered });
  } catch (err) {
    next(err);
  }
});

blogsRouter.get('/:slug', async (req, res, next) => {
  try {
    const posts = await fetchBloggerPosts();
    const slug = req.params.slug.toLowerCase();
    const post = posts.find((p) => p.slug.toLowerCase() === slug) ?? null;

    if (!post) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }

    const related = posts
      .filter((p) => p.slug !== post.slug)
      .sort(
        (a, b) =>
          Number(b.categorySlug === post.categorySlug) -
          Number(a.categorySlug === post.categorySlug)
      )
      .slice(0, 3);

    res.json({ post, related });
  } catch (err) {
    next(err);
  }
});
