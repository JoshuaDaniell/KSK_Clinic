import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { requireAdminAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { imageUploadMiddleware, saveValidatedImage } from '../utils/upload.js';

export const servicesRouter = Router();

function slugifyService(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
}

// Public: list published medical services
servicesRouter.get('/', async (_req, res, next) => {
  try {
    const result = await query<{
      id: number;
      slug: string;
      title: string;
      subtitle: string | null;
      short_description: string;
      overview: string;
      what_it_involves: string;
      when_to_seek_care: string;
      facilities_note: string | null;
      image_url: string | null;
      image_alt: string | null;
      linked_department_id: number | null;
      linked_department_slug: string | null;
      display_order: number;
      is_featured: boolean;
    }>(
      `SELECT
         s.id, s.slug, s.title, s.subtitle, s.short_description, s.overview,
         s.what_it_involves, s.when_to_seek_care, s.facilities_note,
         s.image_url, s.image_alt, s.linked_department_id,
         d.slug AS linked_department_slug, s.display_order, s.is_featured
       FROM medical_services s
       LEFT JOIN departments d ON d.id = s.linked_department_id
       WHERE s.is_published = TRUE
       ORDER BY s.display_order ASC, s.id ASC`
    );

    res.json({
      services: result.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        subtitle: r.subtitle,
        shortDescription: r.short_description,
        overview: r.overview,
        whatItInvolves: r.what_it_involves.split('\n').filter(Boolean),
        whenToSeekCare: r.when_to_seek_care.split('\n').filter(Boolean),
        facilitiesNote: r.facilities_note,
        imageUrl: r.image_url,
        imageAlt: r.image_alt,
        linkedDepartmentId: r.linked_department_id,
        linkedDepartmentSlug: r.linked_department_slug,
        displayOrder: r.display_order,
        isFeatured: r.is_featured,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Admin: list ALL services (published + unpublished)
servicesRouter.get(
  '/admin/all',
  requireAdminAuth,
  requireRole(['super_admin', 'admin', 'desk_staff']),
  async (_req, res, next) => {
    try {
      const result = await query<{
        id: number;
        slug: string;
        title: string;
        subtitle: string | null;
        short_description: string;
        overview: string;
        what_it_involves: string;
        when_to_seek_care: string;
        facilities_note: string | null;
        image_url: string | null;
        image_alt: string | null;
        linked_department_id: number | null;
        display_order: number;
        is_featured: boolean;
        is_published: boolean;
      }>(
        `SELECT id, slug, title, subtitle, short_description, overview,
                what_it_involves, when_to_seek_care, facilities_note,
                image_url, image_alt, linked_department_id,
                display_order, is_featured, is_published
         FROM medical_services
         ORDER BY display_order ASC, id ASC`
      );

      res.json({
        services: result.rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          subtitle: r.subtitle,
          shortDescription: r.short_description,
          overview: r.overview,
          whatItInvolves: r.what_it_involves.split('\n').filter(Boolean),
          whenToSeekCare: r.when_to_seek_care.split('\n').filter(Boolean),
          facilitiesNote: r.facilities_note,
          imageUrl: r.image_url,
          imageAlt: r.image_alt,
          linkedDepartmentId: r.linked_department_id,
          displayOrder: r.display_order,
          isFeatured: r.is_featured,
          isPublished: r.is_published,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// Public: single service detail by slug
servicesRouter.get('/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const svcRes = await query<{
      id: number;
      slug: string;
      title: string;
      subtitle: string | null;
      short_description: string;
      overview: string;
      what_it_involves: string;
      when_to_seek_care: string;
      facilities_note: string | null;
      image_url: string | null;
      image_alt: string | null;
      linked_department_id: number | null;
      linked_department_slug: string | null;
      display_order: number;
      is_featured: boolean;
    }>(
      `SELECT
         s.id, s.slug, s.title, s.subtitle, s.short_description, s.overview,
         s.what_it_involves, s.when_to_seek_care, s.facilities_note,
         s.image_url, s.image_alt, s.linked_department_id,
         d.slug AS linked_department_slug, s.display_order, s.is_featured
       FROM medical_services s
       LEFT JOIN departments d ON d.id = s.linked_department_id
       WHERE s.slug = $1 AND s.is_published = TRUE`,
      [slug]
    );

    if (svcRes.rowCount === 0) {
      throw new HttpError(404, 'Medical service not found.');
    }

    const r = svcRes.rows[0];

    const relatedRes = await query<{
      id: number;
      slug: string;
      title: string;
      subtitle: string | null;
      short_description: string;
      image_url: string | null;
      image_alt: string | null;
    }>(
      `SELECT id, slug, title, subtitle, short_description, image_url, image_alt
       FROM medical_services
       WHERE is_published = TRUE AND id <> $1
       ORDER BY (linked_department_id = $2) DESC, display_order ASC
       LIMIT 3`,
      [r.id, r.linked_department_id]
    );

    const doctorsRes = await query<{
      id: number;
      slug: string | null;
      full_name: string;
      designation: string | null;
      qualifications: string;
      speciality: string;
      fellowship: string | null;
      tnmc_reg_no: string | null;
      profile_image_url: string | null;
    }>(
      `SELECT id, slug, full_name, designation, qualifications, speciality,
              fellowship, tnmc_reg_no, profile_image_url
       FROM doctors
       WHERE is_active = TRUE
       ORDER BY (department_id = $1) DESC, id ASC`,
      [r.linked_department_id]
    );

    res.json({
      service: {
        id: r.id,
        slug: r.slug,
        title: r.title,
        subtitle: r.subtitle,
        shortDescription: r.short_description,
        overview: r.overview,
        whatItInvolves: r.what_it_involves.split('\n').filter(Boolean),
        whenToSeekCare: r.when_to_seek_care.split('\n').filter(Boolean),
        facilitiesNote: r.facilities_note,
        imageUrl: r.image_url,
        imageAlt: r.image_alt,
        linkedDepartmentId: r.linked_department_id,
        linkedDepartmentSlug: r.linked_department_slug,
        displayOrder: r.display_order,
        isFeatured: r.is_featured,
      },
      relatedServices: relatedRes.rows.map((rel) => ({
        id: rel.id,
        slug: rel.slug,
        title: rel.title,
        subtitle: rel.subtitle,
        shortDescription: rel.short_description,
        imageUrl: rel.image_url,
        imageAlt: rel.image_alt,
      })),
      doctors: doctorsRes.rows.map((d) => ({
        id: d.id,
        slug: d.slug,
        fullName: d.full_name,
        designation: d.designation,
        qualifications: d.qualifications,
        speciality: d.speciality,
        fellowship: d.fellowship,
        tnmcRegNo: d.tnmc_reg_no,
        profileImageUrl: d.profile_image_url,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Admin: upload service image
servicesRouter.post(
  '/admin/upload-image',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  imageUploadMiddleware.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new HttpError(400, 'Please choose an image file to upload.');
      }
      const saved = await saveValidatedImage(req.file, 'services');
      res.status(201).json({ imageUrl: saved.apiUrl });
    } catch (err) {
      next(err);
    }
  }
);

const servicePayloadSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(200).nullable().optional(),
  shortDescription: z.string().trim().min(10).max(600),
  overview: z.string().trim().min(10),
  whatItInvolves: z.array(z.string().trim().min(1)).min(1),
  whenToSeekCare: z.array(z.string().trim().min(1)).min(1),
  facilitiesNote: z.string().trim().max(400).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  imageAlt: z.string().trim().max(240).nullable().optional(),
  linkedDepartmentId: z.coerce.number().int().positive().nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

// Admin: create service
servicesRouter.post(
  '/admin',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const input = servicePayloadSchema.parse(req.body);
      const finalSlug = slugifyService(input.slug || input.title);

      const insertRes = await query<{ id: number; slug: string }>(
        `INSERT INTO medical_services (
           slug, title, subtitle, short_description, overview,
           what_it_involves, when_to_seek_care, facilities_note,
           image_url, image_alt, linked_department_id,
           display_order, is_featured, is_published
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         RETURNING id, slug`,
        [
          finalSlug,
          input.title,
          input.subtitle || null,
          input.shortDescription,
          input.overview,
          input.whatItInvolves.join('\n'),
          input.whenToSeekCare.join('\n'),
          input.facilitiesNote || null,
          input.imageUrl || null,
          input.imageAlt || input.title,
          input.linkedDepartmentId ?? null,
          input.displayOrder,
          input.isFeatured,
          input.isPublished,
        ]
      );

      res.status(201).json({ service: insertRes.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: update service
servicesRouter.patch(
  '/admin/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const input = servicePayloadSchema.partial().parse(req.body);

      const existing = await query('SELECT id FROM medical_services WHERE id = $1', [id]);
      if (existing.rowCount === 0) {
        throw new HttpError(404, 'Medical service not found.');
      }

      await query(
        `UPDATE medical_services
         SET title = COALESCE($1, title),
             slug = COALESCE($2, slug),
             subtitle = COALESCE($3, subtitle),
             short_description = COALESCE($4, short_description),
             overview = COALESCE($5, overview),
             what_it_involves = COALESCE($6, what_it_involves),
             when_to_seek_care = COALESCE($7, when_to_seek_care),
             facilities_note = COALESCE($8, facilities_note),
             image_url = COALESCE($9, image_url),
             image_alt = COALESCE($10, image_alt),
             linked_department_id = COALESCE($11, linked_department_id),
             display_order = COALESCE($12, display_order),
             is_featured = COALESCE($13, is_featured),
             is_published = COALESCE($14, is_published),
             updated_at = NOW()
         WHERE id = $15`,
        [
          input.title ?? null,
          input.slug ? slugifyService(input.slug) : null,
          input.subtitle === undefined ? null : input.subtitle,
          input.shortDescription ?? null,
          input.overview ?? null,
          input.whatItInvolves ? input.whatItInvolves.join('\n') : null,
          input.whenToSeekCare ? input.whenToSeekCare.join('\n') : null,
          input.facilitiesNote === undefined ? null : input.facilitiesNote,
          input.imageUrl === undefined ? null : input.imageUrl,
          input.imageAlt === undefined ? null : input.imageAlt,
          input.linkedDepartmentId === undefined ? null : input.linkedDepartmentId,
          input.displayOrder ?? null,
          input.isFeatured ?? null,
          input.isPublished ?? null,
          id,
        ]
      );

      res.json({ message: 'Medical service updated.' });
    } catch (err) {
      next(err);
    }
  }
);

// Admin: delete service
servicesRouter.delete(
  '/admin/:id',
  requireAdminAuth,
  requireRole(['super_admin', 'admin']),
  async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      const del = await query('DELETE FROM medical_services WHERE id = $1 RETURNING id', [id]);
      if (del.rowCount === 0) {
        throw new HttpError(404, 'Medical service not found.');
      }
      res.json({ message: 'Medical service deleted.' });
    } catch (err) {
      next(err);
    }
  }
);
