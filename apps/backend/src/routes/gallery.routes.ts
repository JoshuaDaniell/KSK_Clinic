import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { requireAdminAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { imageUploadMiddleware, saveValidatedImage } from '../utils/upload.js';

export const galleryRouter = Router();

// Public: list published gallery photographs
galleryRouter.get('/', async (req, res, next) => {
  try {
    const schema = z.object({
      category: z.string().trim().max(80).optional(),
    });
    const parsed = schema.parse(req.query);

    const conditions: string[] = ['is_published = TRUE'];
    const params: unknown[] = [];

    if (parsed.category) {
      params.push(parsed.category);
      conditions.push(`category = $${params.length}`);
    }

    const result = await query<{
      id: number;
      image_url: string;
      title: string;
      caption: string | null;
      alt_text: string;
      category: string;
      display_order: number;
      created_at: string;
    }>(
      `SELECT id, image_url, title, caption, alt_text, category, display_order, created_at
       FROM gallery_images
       WHERE ${conditions.join(' AND ')}
       ORDER BY display_order ASC, id ASC`,
      params
    );

    res.json({
      images: result.rows.map((r) => ({
        id: r.id,
        imageUrl: r.image_url,
        title: r.title,
        caption: r.caption,
        altText: r.alt_text,
        category: r.category,
        displayOrder: r.display_order,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Admin: list ALL gallery photos (published + unpublished)
galleryRouter.get(
  '/admin/all',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const result = await query<{
        id: number;
        image_url: string;
        title: string;
        caption: string | null;
        alt_text: string;
        category: string;
        display_order: number;
        is_published: boolean;
        created_at: string;
      }>(
        `SELECT id, image_url, title, caption, alt_text, category, display_order, is_published, created_at
         FROM gallery_images
         ORDER BY display_order ASC, id ASC`
      );

      res.json({
        images: result.rows.map((r) => ({
          id: r.id,
          imageUrl: r.image_url,
          title: r.title,
          caption: r.caption,
          altText: r.alt_text,
          category: r.category,
          displayOrder: r.display_order,
          isPublished: r.is_published,
          createdAt: r.created_at,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: upload a new clinic photograph
galleryRouter.post(
  '/admin/upload',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  imageUploadMiddleware.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new HttpError(400, 'Please choose an image file to upload.');
      }

      const metaSchema = z.object({
        title: z.string().trim().min(2).max(160),
        caption: z.string().trim().max(500).optional().or(z.literal('')),
        altText: z.string().trim().max(240).optional().or(z.literal('')),
        category: z.string().trim().min(2).max(80),
        displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
        isPublished: z
          .union([z.boolean(), z.enum(['true', 'false'])])
          .transform((v) => v === true || v === 'true')
          .default(true),
      });

      const meta = metaSchema.parse(req.body);
      const saved = await saveValidatedImage(req.file, 'gallery');

      const insertRes = await query<{
        id: number;
        image_url: string;
        title: string;
        caption: string | null;
        alt_text: string;
        category: string;
        display_order: number;
        is_published: boolean;
      }>(
        `INSERT INTO gallery_images (
           image_url, title, caption, alt_text, category, display_order, is_published
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, image_url, title, caption, alt_text, category, display_order, is_published`,
        [
          saved.apiUrl,
          meta.title,
          meta.caption || null,
          meta.altText || meta.title,
          meta.category,
          meta.displayOrder,
          meta.isPublished,
        ]
      );

      const row = insertRes.rows[0];
      res.status(201).json({
        image: {
          id: row.id,
          imageUrl: row.image_url,
          title: row.title,
          caption: row.caption,
          altText: row.alt_text,
          category: row.category,
          displayOrder: row.display_order,
          isPublished: row.is_published,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: update title, caption, category, display_order, or publish status
galleryRouter.patch(
  '/admin/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const patchSchema = z.object({
        title: z.string().trim().min(2).max(160).optional(),
        caption: z.string().trim().max(500).nullable().optional(),
        altText: z.string().trim().min(2).max(240).optional(),
        category: z.string().trim().min(2).max(80).optional(),
        displayOrder: z.coerce.number().int().min(0).max(9999).optional(),
        isPublished: z.boolean().optional(),
      });
      const input = patchSchema.parse(req.body);

      const updateRes = await query<{ id: number }>(
        `UPDATE gallery_images
         SET title = COALESCE($1, title),
             caption = COALESCE($2, caption),
             alt_text = COALESCE($3, alt_text),
             category = COALESCE($4, category),
             display_order = COALESCE($5, display_order),
             is_published = COALESCE($6, is_published),
             updated_at = NOW()
         WHERE id = $7
         RETURNING id`,
        [
          input.title ?? null,
          input.caption === undefined ? null : input.caption,
          input.altText ?? null,
          input.category ?? null,
          input.displayOrder ?? null,
          input.isPublished ?? null,
          id,
        ]
      );

      if (updateRes.rowCount === 0) {
        throw new HttpError(404, 'Gallery image not found.');
      }
      res.json({ message: 'Gallery image updated.' });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: delete gallery image
galleryRouter.delete(
  '/admin/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const del = await query('DELETE FROM gallery_images WHERE id = $1 RETURNING id', [id]);
      if (del.rowCount === 0) {
        throw new HttpError(404, 'Gallery image not found.');
      }
      res.json({ message: 'Gallery image deleted.' });
    } catch (err) {
      next(err);
    }
  }
);
